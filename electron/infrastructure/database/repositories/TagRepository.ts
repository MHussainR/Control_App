import type Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import type { Tag } from '../../../../shared/types.js';
import { asRow, type DbRow } from '../row.js';

export class TagRepository {
  constructor(private db: Database.Database) {}

  list(): Tag[] {
    return this.db.prepare('SELECT * FROM tags ORDER BY name ASC').all().map(row => this.map(asRow(row)));
  }

  create(name: string, color = '#6b7280'): Tag {
    const id = uuidv4();
    const now = new Date().toISOString();
    this.db.prepare('INSERT INTO tags (id, name, color, created_at) VALUES (?, ?, ?, ?)').run(id, name, color, now);
    return this.map(asRow(this.db.prepare('SELECT * FROM tags WHERE id = ?').get(id)));
  }

  listForDocument(documentId: string): Tag[] {
    return this.db.prepare(`
      SELECT t.* FROM tags t
      JOIN document_tags dt ON dt.tag_id = t.id
      WHERE dt.document_id = ?
      ORDER BY t.name ASC
    `).all(documentId).map(row => this.map(asRow(row)));
  }

  setForDocument(documentId: string, tagIds: string[]): void {
    const tx = this.db.transaction((docId: string, ids: string[]) => {
      this.db.prepare('DELETE FROM document_tags WHERE document_id = ?').run(docId);
      const stmt = this.db.prepare('INSERT INTO document_tags (document_id, tag_id) VALUES (?, ?)');
      for (const tagId of ids) stmt.run(docId, tagId);
    });
    tx(documentId, tagIds);
  }

  private map(row: DbRow): Tag {
    return {
      id: row.id as string,
      name: row.name as string,
      color: row.color as string,
      created_at: row.created_at as string,
    };
  }
}
