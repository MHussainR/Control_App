import type Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import type { Annotation, AnnotationType } from '../../../../shared/types.js';
import { asRow, type DbRow } from '../row.js';

export interface AnnotationInput {
  id?: string;
  document_id: string;
  page: number;
  type: AnnotationType;
  color: string;
  width: number;
  opacity: number;
  data: string;
}

export class AnnotationRepository {
  constructor(private db: Database.Database) {}

  listByDocument(documentId: string): Annotation[] {
    return this.db.prepare(
      'SELECT * FROM annotations WHERE document_id = ? ORDER BY page ASC, created_at ASC',
    ).all(documentId).map(row => this.map(asRow(row)));
  }

  listByPage(documentId: string, page: number): Annotation[] {
    return this.db.prepare(
      'SELECT * FROM annotations WHERE document_id = ? AND page = ? ORDER BY created_at ASC',
    ).all(documentId, page).map(row => this.map(asRow(row)));
  }

  upsert(input: AnnotationInput): Annotation {
    const id = input.id ?? uuidv4();
    const now = new Date().toISOString();
    const existing = input.id ? this.getById(input.id) : null;

    if (existing) {
      this.db.prepare(`
        UPDATE annotations SET page = ?, type = ?, color = ?, width = ?, opacity = ?, data = ?, updated_at = ?
        WHERE id = ?
      `).run(input.page, input.type, input.color, input.width, input.opacity, input.data, now, id);
    } else {
      this.db.prepare(`
        INSERT INTO annotations (id, document_id, page, type, color, width, opacity, data, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, input.document_id, input.page, input.type, input.color, input.width, input.opacity, input.data, now, now);
    }
    return this.getById(id)!;
  }

  batchUpsert(annotations: AnnotationInput[]): void {
    const stmt = this.db.transaction((items: AnnotationInput[]) => {
      for (const item of items) this.upsert(item);
    });
    stmt(annotations);
  }

  /** Replace document annotations: upsert current set and remove orphans. */
  syncDocument(documentId: string, items: AnnotationInput[]): void {
    const sync = this.db.transaction((docId: string, anns: AnnotationInput[]) => {
      const keepIds = new Set(anns.map(a => a.id).filter((id): id is string => Boolean(id)));
      for (const existing of this.listByDocument(docId)) {
        if (!keepIds.has(existing.id)) this.delete(existing.id);
      }
      for (const item of anns) this.upsert(item);
    });
    sync(documentId, items);
  }

  delete(id: string): void {
    this.db.prepare('DELETE FROM annotations WHERE id = ?').run(id);
  }

  deleteByDocument(documentId: string): void {
    this.db.prepare('DELETE FROM annotations WHERE document_id = ?').run(documentId);
  }

  getById(id: string): Annotation | null {
    const row = this.db.prepare('SELECT * FROM annotations WHERE id = ?').get(id);
    return row ? this.map(asRow(row)) : null;
  }

  private map(row: DbRow): Annotation {
    return {
      id: row.id as string,
      document_id: row.document_id as string,
      page: row.page as number,
      type: row.type as Annotation['type'],
      color: row.color as string,
      width: row.width as number,
      opacity: row.opacity as number,
      data: row.data as string,
      created_at: row.created_at as string,
      updated_at: row.updated_at as string,
    };
  }
}
