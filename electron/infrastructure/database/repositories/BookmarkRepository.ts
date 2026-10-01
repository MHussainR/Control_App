import type Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import type { Bookmark } from '../../../../shared/types.js';
import { asRow, type DbRow } from '../row.js';

export class BookmarkRepository {
  constructor(private db: Database.Database) {}

  listByDocument(documentId: string): Bookmark[] {
    return this.db.prepare(
      'SELECT * FROM bookmarks WHERE document_id = ? ORDER BY page ASC, created_at ASC',
    ).all(documentId).map(row => this.map(asRow(row)));
  }

  create(documentId: string, page: number, title: string, note?: string): Bookmark {
    const id = uuidv4();
    const now = new Date().toISOString();
    this.db.prepare(`
      INSERT INTO bookmarks (id, document_id, page, title, note, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, documentId, page, title, note ?? null, now);
    return this.getById(id)!;
  }

  delete(id: string): void {
    this.db.prepare('DELETE FROM bookmarks WHERE id = ?').run(id);
  }

  getById(id: string): Bookmark | null {
    const row = this.db.prepare('SELECT * FROM bookmarks WHERE id = ?').get(id);
    return row ? this.map(asRow(row)) : null;
  }

  private map(row: DbRow): Bookmark {
    return {
      id: row.id as string,
      document_id: row.document_id as string,
      page: row.page as number,
      title: row.title as string,
      note: row.note as string | null,
      created_at: row.created_at as string,
    };
  }
}
