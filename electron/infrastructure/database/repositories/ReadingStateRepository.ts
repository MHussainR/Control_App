import type Database from 'better-sqlite3';
import type { DocumentReadingState } from '../../../../shared/types.js';
import { asRow, type DbRow } from '../row.js';

export class ReadingStateRepository {
  constructor(private db: Database.Database) {}

  get(documentId: string): DocumentReadingState | null {
    const row = this.db.prepare('SELECT * FROM document_reading_state WHERE document_id = ?').get(documentId);
    return row ? this.map(asRow(row)) : null;
  }

  upsert(state: Omit<DocumentReadingState, 'updated_at'>): DocumentReadingState {
    const now = new Date().toISOString();
    this.db.prepare(`
      INSERT INTO document_reading_state (document_id, last_page, zoom_level, scroll_x, scroll_y, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(document_id) DO UPDATE SET
        last_page = excluded.last_page,
        zoom_level = excluded.zoom_level,
        scroll_x = excluded.scroll_x,
        scroll_y = excluded.scroll_y,
        updated_at = excluded.updated_at
    `).run(state.document_id, state.last_page, state.zoom_level, state.scroll_x, state.scroll_y, now);
    return this.get(state.document_id)!;
  }

  private map(row: DbRow): DocumentReadingState {
    return {
      document_id: row.document_id as string,
      last_page: row.last_page as number,
      zoom_level: row.zoom_level as number,
      scroll_x: row.scroll_x as number,
      scroll_y: row.scroll_y as number,
      updated_at: row.updated_at as string,
    };
  }
}
