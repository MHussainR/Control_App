import type Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import { NOTEBOOK_BG_SIZE_LIMITS, NOTEBOOK_GRID_LIMITS, type CreateNotebookInput, type Notebook, type NotebookPage, type NotebookPageSize, type PageStroke } from '../../../../shared/types.js';
import { asRow, type DbRow } from '../row.js';
import type { AnnotationType } from '../../../../shared/types.js';

function clampGrid(value: number, max: number): number {
  return Math.min(max, Math.max(1, Math.round(Number(value) || 1)));
}

/** 0 means "use the background's default"; anything else is kept within a sensible range. */
function clampBgSize(value: number): number {
  const n = Math.round(Number(value) || 0);
  if (n <= 0) return 0;
  return Math.min(NOTEBOOK_BG_SIZE_LIMITS.max, Math.max(NOTEBOOK_BG_SIZE_LIMITS.min, n));
}

export class NotebookRepository {
  constructor(private db: Database.Database) {}

  list(courseId?: string): Notebook[] {
    const sql = courseId
      ? `SELECT nb.*, c.name as course_name, (SELECT COUNT(*) FROM notebook_pages p WHERE p.notebook_id = nb.id) as page_count
         FROM notebooks nb LEFT JOIN courses c ON c.id = nb.course_id WHERE nb.course_id = ? ORDER BY nb.updated_at DESC`
      : `SELECT nb.*, c.name as course_name, (SELECT COUNT(*) FROM notebook_pages p WHERE p.notebook_id = nb.id) as page_count
         FROM notebooks nb LEFT JOIN courses c ON c.id = nb.course_id ORDER BY nb.updated_at DESC`;
    const rows = courseId ? this.db.prepare(sql).all(courseId) : this.db.prepare(sql).all();
    return rows.map(r => this.mapNotebook(asRow(r)));
  }

  getById(id: string): Notebook | null {
    const row = this.db.prepare(`
      SELECT nb.*, c.name as course_name, (SELECT COUNT(*) FROM notebook_pages p WHERE p.notebook_id = nb.id) as page_count
      FROM notebooks nb LEFT JOIN courses c ON c.id = nb.course_id WHERE nb.id = ?
    `).get(id);
    return row ? this.mapNotebook(asRow(row)) : null;
  }

  create(input: CreateNotebookInput): Notebook {
    const id = uuidv4();
    const now = new Date().toISOString();
    this.db.prepare(`INSERT INTO notebooks (id, title, course_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`)
      .run(id, input.title, input.course_id ?? null, now, now);
    this.addPage(id, 'Page 1');
    return this.getById(id)!;
  }

  updateTitle(id: string, title: string): Notebook {
    return this.update(id, { title });
  }

  update(id: string, input: { title?: string; course_id?: string | null; source_document_id?: string | null }): Notebook {
    const existing = this.getById(id);
    if (!existing) throw new Error('Notebook not found');
    const now = new Date().toISOString();
    // Moving a notebook to another course (or none) means it is no longer that course's default.
    if (input.course_id !== undefined && input.course_id !== existing.course_id) {
      this.db.prepare('UPDATE notebooks SET is_course_default = 0 WHERE id = ?').run(id);
    }
    this.db.prepare(
      'UPDATE notebooks SET title = ?, course_id = ?, source_document_id = ?, updated_at = ? WHERE id = ?',
    ).run(
      input.title ?? existing.title,
      input.course_id !== undefined ? input.course_id : existing.course_id,
      input.source_document_id !== undefined ? input.source_document_id : (existing.source_document_id ?? null),
      now,
      id,
    );
    return this.getById(id)!;
  }

  delete(id: string): void {
    this.db.prepare('DELETE FROM notebooks WHERE id = ?').run(id);
  }

  getCourseNotebook(courseId: string): Notebook | null {
    const row = this.db.prepare('SELECT id FROM notebooks WHERE course_id = ? AND is_course_default = 1').get(courseId) as { id: string } | undefined;
    return row ? this.getById(row.id) : null;
  }

  /** Returns the course's default notebook, creating it first if the course has none yet. */
  ensureCourseNotebook(courseId: string, courseName: string): Notebook {
    const existing = this.getCourseNotebook(courseId);
    if (existing) return existing;
    const create = this.db.transaction(() => {
      const nb = this.create({ title: `${courseName} Notebook`, course_id: courseId });
      this.db.prepare('UPDATE notebooks SET is_course_default = 1 WHERE id = ?').run(nb.id);
      return nb.id;
    });
    return this.getById(create())!;
  }

  findPageBySourceDocument(documentId: string): NotebookPage | null {
    const row = this.db.prepare(
      'SELECT * FROM notebook_pages WHERE source_document_id = ? ORDER BY created_at ASC LIMIT 1',
    ).get(documentId);
    return row ? this.mapPage(asRow(row)) : null;
  }

  /** Appends a blank page that will hold an imported PDF. */
  addPdfPage(notebookId: string, title: string, documentId: string): NotebookPage {
    const page = this.addPage(notebookId, title);
    this.db.prepare("UPDATE notebook_pages SET source_document_id = ?, background = 'blank', page_size = 'full' WHERE id = ?")
      .run(documentId, page.id);
    return this.getPage(page.id)!;
  }

  /** Removes a page without the "keep at least one page" guard (rolling back a failed import). */
  removePage(id: string): void {
    this.db.prepare('DELETE FROM notebook_pages WHERE id = ?').run(id);
  }

  listPages(notebookId: string): NotebookPage[] {
    return this.db.prepare(
      'SELECT * FROM notebook_pages WHERE notebook_id = ? ORDER BY page_index ASC',
    ).all(notebookId).map(r => this.mapPage(asRow(r)));
  }

  getPage(id: string): NotebookPage | null {
    const row = this.db.prepare('SELECT * FROM notebook_pages WHERE id = ?').get(id);
    return row ? this.mapPage(asRow(row)) : null;
  }

  addPage(notebookId: string, title = 'Untitled page'): NotebookPage {
    const id = uuidv4();
    const now = new Date().toISOString();
    const max = this.db.prepare('SELECT COALESCE(MAX(page_index), -1) as m FROM notebook_pages WHERE notebook_id = ?').get(notebookId) as { m: number };
    this.db.prepare(`
      INSERT INTO notebook_pages (id, notebook_id, title, page_index, content, created_at, updated_at, page_size, background, canvas_height, scroll_offset_y, grid_cols, grid_rows)
      VALUES (?, ?, ?, ?, '', ?, ?, 'a4', 'ruled', 1123, 0, ?, 1)
    `).run(id, notebookId, title, max.m + 1, now, now, NOTEBOOK_GRID_LIMITS.defaultCols);
    this.db.prepare('UPDATE notebooks SET updated_at = ? WHERE id = ?').run(now, notebookId);
    return this.getPage(id)!;
  }

  updatePage(id: string, input: {
    title?: string;
    content?: string;
    page_size?: string;
    background?: string;
    canvas_height?: number;
    scroll_offset_y?: number;
    grid_cols?: number;
    grid_rows?: number;
    bg_size?: number;
  }): NotebookPage {
    const existing = this.getPage(id);
    if (!existing) throw new Error('Page not found');
    const now = new Date().toISOString();
    this.db.prepare(`
      UPDATE notebook_pages SET title = ?, content = ?, page_size = ?, background = ?,
        canvas_height = ?, scroll_offset_y = ?, grid_cols = ?, grid_rows = ?, bg_size = ?, updated_at = ? WHERE id = ?
    `).run(
      input.title ?? existing.title,
      input.content !== undefined ? input.content : existing.content,
      input.page_size ?? existing.page_size,
      input.background ?? existing.background,
      input.canvas_height ?? existing.canvas_height,
      input.scroll_offset_y !== undefined ? input.scroll_offset_y : existing.scroll_offset_y,
      input.grid_cols === undefined ? (existing.grid_cols ?? 0) : input.grid_cols <= 0 ? 0 : clampGrid(input.grid_cols, NOTEBOOK_GRID_LIMITS.maxCols),
      input.grid_rows === undefined ? (existing.grid_rows ?? 0) : input.grid_rows <= 0 ? 0 : clampGrid(input.grid_rows, NOTEBOOK_GRID_LIMITS.maxRows),
      input.bg_size === undefined ? (existing.bg_size ?? 0) : clampBgSize(input.bg_size),
      now,
      id,
    );
    this.db.prepare('UPDATE notebooks SET updated_at = ? WHERE id = ?').run(now, existing.notebook_id);
    return this.getPage(id)!;
  }

  deletePage(id: string): void {
    const page = this.db.prepare('SELECT notebook_id FROM notebook_pages WHERE id = ?').get(id) as { notebook_id: string } | undefined;
    if (page) {
      const count = (this.db.prepare('SELECT COUNT(*) AS n FROM notebook_pages WHERE notebook_id = ?').get(page.notebook_id) as { n: number }).n;
      if (count <= 1) throw new Error('A notebook needs at least one page.');
    }
    this.db.prepare('DELETE FROM notebook_pages WHERE id = ?').run(id);
  }

  reorderPages(notebookId: string, pageIds: string[]): void {
    const now = new Date().toISOString();
    const tx = this.db.transaction(() => {
      pageIds.forEach((id, index) => {
        this.db.prepare('UPDATE notebook_pages SET page_index = ?, updated_at = ? WHERE id = ? AND notebook_id = ?')
          .run(index, now, id, notebookId);
      });
      this.db.prepare('UPDATE notebooks SET updated_at = ? WHERE id = ?').run(now, notebookId);
    });
    tx();
  }

  listStrokes(pageId: string): PageStroke[] {
    return this.db.prepare('SELECT * FROM page_strokes WHERE page_id = ? ORDER BY created_at ASC')
      .all(pageId).map(r => this.mapStroke(asRow(r)));
  }

  syncStrokes(pageId: string, items: Omit<PageStroke, 'created_at' | 'updated_at'>[]): void {
    const sync = this.db.transaction(() => {
      const keep = new Set(items.map(i => i.id));
      for (const existing of this.listStrokes(pageId)) {
        if (!keep.has(existing.id)) this.db.prepare('DELETE FROM page_strokes WHERE id = ?').run(existing.id);
      }
      const now = new Date().toISOString();
      for (const item of items) {
        const found = this.db.prepare('SELECT id FROM page_strokes WHERE id = ?').get(item.id);
        if (found) {
          this.db.prepare(`UPDATE page_strokes SET type = ?, color = ?, width = ?, opacity = ?, data = ?, updated_at = ? WHERE id = ?`)
            .run(item.type, item.color, item.width, item.opacity, item.data, now, item.id);
        } else {
          this.db.prepare(`
            INSERT INTO page_strokes (id, page_id, type, color, width, opacity, data, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(item.id, pageId, item.type, item.color, item.width, item.opacity, item.data, now, now);
        }
      }
    });
    sync();
  }

  preparePdfImport(notebookId: string, pageId: string, sourceDocumentId: string | null, title: string): void {
    const now = new Date().toISOString();
    this.db.prepare('UPDATE notebooks SET title = ?, source_document_id = ?, updated_at = ? WHERE id = ?')
      .run(title, sourceDocumentId, now, notebookId);
    this.db.prepare(
      'UPDATE notebook_pages SET title = ?, background = ?, page_size = ?, updated_at = ? WHERE id = ?',
    ).run(title, 'blank', 'a4', now, pageId);
    this.db.prepare('DELETE FROM page_strokes WHERE page_id = ?').run(pageId);
  }

  finalizePdfImport(
    pageId: string,
    canvasHeight: number,
    strokes: Omit<PageStroke, 'created_at' | 'updated_at'>[],
    grid?: { cols: number; rows: number; pageSize: NotebookPageSize },
  ): void {
    const page = this.getPage(pageId);
    if (!page) throw new Error('Page not found');
    const now = new Date().toISOString();
    if (grid) {
      const pageSize = ['a4', 'letter', 'landscape'].includes(grid.pageSize) ? grid.pageSize : 'a4';
      this.db.prepare(`
        UPDATE notebook_pages SET canvas_height = ?, background = 'blank', page_size = ?, grid_cols = ?, grid_rows = ?, updated_at = ? WHERE id = ?
      `).run(
        canvasHeight,
        pageSize,
        clampGrid(grid.cols, NOTEBOOK_GRID_LIMITS.maxCols),
        clampGrid(grid.rows, NOTEBOOK_GRID_LIMITS.maxRows),
        now,
        pageId,
      );
    } else {
      this.db.prepare('UPDATE notebook_pages SET canvas_height = ?, background = ?, updated_at = ? WHERE id = ?')
        .run(canvasHeight, 'blank', now, pageId);
    }
    this.db.prepare('UPDATE notebooks SET updated_at = ? WHERE id = ?').run(now, page.notebook_id);
    this.syncStrokes(pageId, strokes);
  }

  private mapNotebook(row: DbRow): Notebook {
    return {
      id: row.id as string,
      title: row.title as string,
      course_id: row.course_id as string | null,
      source_document_id: (row.source_document_id as string | null) ?? null,
      created_at: row.created_at as string,
      updated_at: row.updated_at as string,
      course_name: (row.course_name as string | null) ?? null,
      page_count: Number(row.page_count ?? 0),
      is_favorite: Number(row.is_favorite ?? 0),
      is_course_default: Number(row.is_course_default ?? 0),
    };
  }

  private mapPage(row: DbRow): NotebookPage {
    return {
      id: row.id as string,
      notebook_id: row.notebook_id as string,
      title: row.title as string,
      page_index: row.page_index as number,
      content: row.content as string,
      page_size: (row.page_size as string | undefined) ?? 'full',
      background: (row.background as string | undefined) ?? 'blank',
      canvas_height: Number(row.canvas_height ?? 3369),
      scroll_offset_y: Number(row.scroll_offset_y ?? 0),
      source_document_id: (row.source_document_id as string | null | undefined) ?? null,
      grid_cols: Number(row.grid_cols ?? 0),
      grid_rows: Number(row.grid_rows ?? 0),
      bg_size: Number(row.bg_size ?? 0),
      created_at: row.created_at as string,
      updated_at: row.updated_at as string,
    };
  }

  private mapStroke(row: DbRow): PageStroke {
    return {
      id: row.id as string,
      page_id: row.page_id as string,
      type: row.type as AnnotationType,
      color: row.color as string,
      width: row.width as number,
      opacity: row.opacity as number,
      data: row.data as string,
      created_at: row.created_at as string,
      updated_at: row.updated_at as string,
    };
  }
}
