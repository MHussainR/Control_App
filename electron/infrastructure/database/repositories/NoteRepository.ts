import type Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import type { CreateNoteInput, Note, PageStroke, UpdateNoteInput } from '../../../../shared/types.js';
import type { AnnotationType } from '../../../../shared/types.js';
import { asRow, type DbRow } from '../row.js';

export class NoteRepository {
  constructor(private db: Database.Database) {}

  list(courseId?: string): Note[] {
    const sql = courseId
      ? `SELECT n.*, c.name as course_name FROM notes n LEFT JOIN courses c ON c.id = n.course_id WHERE n.course_id = ? ORDER BY n.updated_at DESC`
      : `SELECT n.*, c.name as course_name FROM notes n LEFT JOIN courses c ON c.id = n.course_id ORDER BY n.updated_at DESC`;
    const rows = courseId ? this.db.prepare(sql).all(courseId) : this.db.prepare(sql).all();
    return rows.map(r => this.map(asRow(r)));
  }

  getById(id: string): Note | null {
    const row = this.db.prepare(
      `SELECT n.*, c.name as course_name FROM notes n LEFT JOIN courses c ON c.id = n.course_id WHERE n.id = ?`,
    ).get(id);
    return row ? this.map(asRow(row)) : null;
  }

  getRecent(limit = 8): Note[] {
    return this.db.prepare(
      `SELECT n.*, c.name as course_name FROM notes n LEFT JOIN courses c ON c.id = n.course_id ORDER BY n.updated_at DESC LIMIT ?`,
    ).all(limit).map(r => this.map(asRow(r)));
  }

  create(input: CreateNoteInput): Note {
    const id = uuidv4();
    const now = new Date().toISOString();
    this.db.prepare(`
      INSERT INTO notes (id, title, content, course_id, type, created_from, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, input.title, input.content ?? '', input.course_id ?? null, input.type ?? 'markdown', input.created_from ?? null, now, now);
    return this.getById(id)!;
  }

  update(id: string, input: UpdateNoteInput): Note {
    const existing = this.getById(id);
    if (!existing) throw new Error(`Note not found: ${id}`);
    const now = new Date().toISOString();
    this.db.prepare(`
      UPDATE notes SET title = ?, content = ?, course_id = ?, type = ?, is_favorite = ?, updated_at = ? WHERE id = ?
    `).run(
      input.title ?? existing.title,
      input.content !== undefined ? input.content : existing.content,
      input.course_id !== undefined ? input.course_id : existing.course_id,
      input.type ?? existing.type,
      input.is_favorite !== undefined ? input.is_favorite : existing.is_favorite ?? 0,
      now,
      id,
    );
    return this.getById(id)!;
  }

  delete(id: string): void {
    this.db.prepare('DELETE FROM notes WHERE id = ?').run(id);
  }

  listStrokes(noteId: string): PageStroke[] {
    return this.db.prepare('SELECT * FROM note_strokes WHERE note_id = ? ORDER BY created_at ASC')
      .all(noteId).map(r => ({
        id: (r as { id: string }).id,
        page_id: noteId,
        type: (r as { type: AnnotationType }).type,
        color: (r as { color: string }).color,
        width: (r as { width: number }).width,
        opacity: (r as { opacity: number }).opacity,
        data: (r as { data: string }).data,
        created_at: (r as { created_at: string }).created_at,
        updated_at: (r as { updated_at: string }).updated_at,
      }));
  }

  syncStrokes(noteId: string, items: Omit<PageStroke, 'created_at' | 'updated_at'>[]): void {
    const sync = this.db.transaction(() => {
      const keep = new Set(items.map(i => i.id));
      for (const existing of this.listStrokes(noteId)) {
        if (!keep.has(existing.id)) this.db.prepare('DELETE FROM note_strokes WHERE id = ?').run(existing.id);
      }
      const now = new Date().toISOString();
      for (const item of items) {
        const found = this.db.prepare('SELECT id FROM note_strokes WHERE id = ?').get(item.id);
        if (found) {
          this.db.prepare(`UPDATE note_strokes SET type = ?, color = ?, width = ?, opacity = ?, data = ?, updated_at = ? WHERE id = ?`)
            .run(item.type, item.color, item.width, item.opacity, item.data, now, item.id);
        } else {
          this.db.prepare(`
            INSERT INTO note_strokes (id, note_id, type, color, width, opacity, data, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(item.id, noteId, item.type, item.color, item.width, item.opacity, item.data, now, now);
        }
      }
    });
    sync();
  }

  private map(row: DbRow): Note {
    return {
      id: row.id as string,
      title: row.title as string,
      content: row.content as string,
      course_id: row.course_id as string | null,
      type: row.type as Note['type'],
      created_from: row.created_from as string | null,
      created_at: row.created_at as string,
      updated_at: row.updated_at as string,
      course_name: (row.course_name as string | null) ?? null,
      is_favorite: Number(row.is_favorite ?? 0),
    };
  }
}
