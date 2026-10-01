import type Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import type { PageNote } from '../../../../shared/types.js';
import { asRow, type DbRow } from '../row.js';

export class PageNoteRepository {
  constructor(private db: Database.Database) {}

  get(documentId: string, page: number): PageNote | null {
    const row = this.db.prepare(
      'SELECT * FROM page_notes WHERE document_id = ? AND page = ?',
    ).get(documentId, page);
    return row ? this.map(asRow(row)) : null;
  }

  listByDocument(documentId: string): PageNote[] {
    return this.db.prepare(
      'SELECT * FROM page_notes WHERE document_id = ? ORDER BY page ASC',
    ).all(documentId).map(row => this.map(asRow(row)));
  }

  upsert(documentId: string, page: number, content: string): PageNote {
    const existing = this.get(documentId, page);
    const now = new Date().toISOString();

    if (existing) {
      this.db.prepare(`
        UPDATE page_notes SET content = ?, updated_at = ? WHERE id = ?
      `).run(content, now, existing.id);
      return this.get(documentId, page)!;
    }

    const id = uuidv4();
    this.db.prepare(`
      INSERT INTO page_notes (id, document_id, page, content, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, documentId, page, content, now, now);
    return this.get(documentId, page)!;
  }

  private map(row: DbRow): PageNote {
    return {
      id: row.id as string,
      document_id: row.document_id as string,
      page: row.page as number,
      content: row.content as string,
      created_at: row.created_at as string,
      updated_at: row.updated_at as string,
    };
  }
}
