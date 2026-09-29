import type Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import type { Document, DocumentFilters, DocumentWithCourse } from '../../../../shared/types.js';
import { asRow, type DbRow } from '../row.js';

export interface DocumentUpsertInput {
  course_id: string;
  path: string;
  filename: string;
  extension: string | null;
  file_size: number;
  modified_at: string | null;
  mime_type: string | null;
}

export class DocumentRepository {
  constructor(private db: Database.Database) {}

  list(filters: DocumentFilters = {}): DocumentWithCourse[] {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (filters.course_id) {
      conditions.push('d.course_id = ?');
      params.push(filters.course_id);
    }
    if (filters.extension) {
      conditions.push('d.extension = ?');
      params.push(filters.extension);
    }
    if (filters.is_missing !== undefined) {
      conditions.push('d.is_missing = ?');
      params.push(filters.is_missing ? 1 : 0);
    }
    if (filters.search) {
      conditions.push('(d.filename LIKE ? OR d.path LIKE ?)');
      params.push(`%${filters.search}%`, `%${filters.search}%`);
    }
    if (filters.tag_id) {
      conditions.push('EXISTS (SELECT 1 FROM document_tags dt WHERE dt.document_id = d.id AND dt.tag_id = ?)');
      params.push(filters.tag_id);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    return this.db.prepare(`
      SELECT d.*, c.name as course_name
      FROM documents d
      JOIN courses c ON c.id = d.course_id
      ${where}
      ORDER BY d.filename ASC
    `).all(...params).map(row => this.mapWithCourse(asRow(row)));
  }

  getById(id: string): DocumentWithCourse | null {
    const row = this.db.prepare(`
      SELECT d.*, c.name as course_name
      FROM documents d
      JOIN courses c ON c.id = d.course_id
      WHERE d.id = ?
    `).get(id);
    return row ? this.mapWithCourse(asRow(row)) : null;
  }

  getByPath(filePath: string): Document | null {
    const row = this.db.prepare('SELECT * FROM documents WHERE path = ?').get(filePath);
    return row ? this.map(asRow(row)) : null;
  }

  upsert(input: DocumentUpsertInput): Document {
    const existing = this.getByPath(input.path);
    const now = new Date().toISOString();

    if (existing) {
      this.db.prepare(`
        UPDATE documents SET
          course_id = ?, filename = ?, extension = ?, file_size = ?,
          modified_at = ?, mime_type = ?, is_missing = 0, last_indexed_at = ?
        WHERE id = ?
      `).run(
        input.course_id, input.filename, input.extension, input.file_size,
        input.modified_at, input.mime_type, now, existing.id,
      );
      return this.getById(existing.id)!;
    }

    const id = uuidv4();
    this.db.prepare(`
      INSERT INTO documents (id, course_id, path, filename, extension, file_size, modified_at, created_at, mime_type, is_missing, last_indexed_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
    `).run(
      id, input.course_id, input.path, input.filename, input.extension,
      input.file_size, input.modified_at, now, input.mime_type, now,
    );
    return this.getById(id)!;
  }

  markMissing(path: string): void {
    this.db.prepare('UPDATE documents SET is_missing = 1 WHERE path = ?').run(path);
  }

  markMissingById(id: string): void {
    this.db.prepare('UPDATE documents SET is_missing = 1 WHERE id = ?').run(id);
  }

  updatePath(
    id: string,
    newPath: string,
    filename: string,
    meta?: { file_size?: number; modified_at?: string | null },
  ): Document {
    const now = new Date().toISOString();
    this.db.prepare(`
      UPDATE documents SET
        path = ?, filename = ?, is_missing = 0, last_indexed_at = ?,
        file_size = COALESCE(?, file_size),
        modified_at = COALESCE(?, modified_at)
      WHERE id = ?
    `).run(
      newPath,
      filename,
      now,
      meta?.file_size ?? null,
      meta?.modified_at ?? null,
      id,
    );
    return this.getById(id)!;
  }

  recordOpened(id: string): void {
    this.db.prepare('UPDATE documents SET last_opened_at = ? WHERE id = ?').run(new Date().toISOString(), id);
  }

  getRecent(limit = 10): DocumentWithCourse[] {
    return this.db.prepare(`
      SELECT d.*, c.name as course_name
      FROM documents d
      JOIN courses c ON c.id = d.course_id
      WHERE d.last_opened_at IS NOT NULL AND d.is_missing = 0
      ORDER BY d.last_opened_at DESC
      LIMIT ?
    `).all(limit).map(row => this.mapWithCourse(asRow(row)));
  }

  getRecentByCourse(courseId: string, limit = 5): DocumentWithCourse[] {
    return this.db.prepare(`
      SELECT d.*, c.name as course_name
      FROM documents d
      JOIN courses c ON c.id = d.course_id
      WHERE d.course_id = ? AND d.is_missing = 0
      ORDER BY COALESCE(d.last_opened_at, d.last_indexed_at) DESC
      LIMIT ?
    `).all(courseId, limit).map(row => this.mapWithCourse(asRow(row)));
  }

  private map(row: DbRow): Document {
    return {
      id: row.id as string,
      course_id: row.course_id as string,
      path: row.path as string,
      filename: row.filename as string,
      extension: row.extension as string | null,
      file_size: row.file_size as number,
      modified_at: row.modified_at as string | null,
      created_at: row.created_at as string,
      mime_type: row.mime_type as string | null,
      is_missing: Boolean(row.is_missing),
      last_indexed_at: row.last_indexed_at as string,
      last_opened_at: row.last_opened_at as string | null,
    };
  }

  private mapWithCourse(row: DbRow): DocumentWithCourse {
    return {
      ...this.map(row),
      course_name: row.course_name as string,
    };
  }
}
