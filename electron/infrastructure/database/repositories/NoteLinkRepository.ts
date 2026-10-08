import type Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import type { CreateNoteLinkInput, NoteLink } from '../../../../shared/types.js';
import { asRow, type DbRow } from '../row.js';

export class NoteLinkRepository {
  constructor(private db: Database.Database) {}

  listByNote(noteId: string): NoteLink[] {
    return this.db.prepare('SELECT * FROM note_links WHERE note_id = ? ORDER BY created_at DESC')
      .all(noteId).map(r => this.map(asRow(r)));
  }

  listBacklinks(targetType: string, targetId: string): NoteLink[] {
    return this.db.prepare('SELECT * FROM note_links WHERE target_type = ? AND target_id = ? ORDER BY created_at DESC')
      .all(targetType, targetId).map(r => this.map(asRow(r)));
  }

  create(input: CreateNoteLinkInput): NoteLink {
    const id = uuidv4();
    const now = new Date().toISOString();
    this.db.prepare(`
      INSERT INTO note_links (id, note_id, target_type, target_id, page, snippet, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, input.note_id, input.target_type, input.target_id, input.page ?? null, input.snippet ?? null, now);
    return this.map(asRow(this.db.prepare('SELECT * FROM note_links WHERE id = ?').get(id)));
  }

  delete(id: string): void {
    this.db.prepare('DELETE FROM note_links WHERE id = ?').run(id);
  }

  private map(row: DbRow): NoteLink {
    return {
      id: row.id as string,
      note_id: row.note_id as string,
      target_type: row.target_type as NoteLink['target_type'],
      target_id: row.target_id as string,
      page: (row.page as number | null) ?? null,
      snippet: (row.snippet as string | null) ?? null,
      created_at: row.created_at as string,
    };
  }
}
