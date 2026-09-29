import type Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import type { PendingFile } from '../../../../shared/types.js';
import { asRow } from '../row.js';

export class PendingFileRepository {
  constructor(private db: Database.Database) {}

  list(): PendingFile[] {
    return this.db.prepare(`
      SELECT pf.*, c.name as course_name
      FROM pending_files pf
      JOIN courses c ON c.id = pf.course_id
      ORDER BY pf.detected_at DESC
    `).all().map(row => {
      const r = asRow(row);
      return {
        id: r.id as string,
        course_id: r.course_id as string,
        course_name: r.course_name as string,
        path: r.path as string,
        filename: r.filename as string,
        detected_at: r.detected_at as string,
      };
    });
  }

  add(courseId: string, filePath: string, filename: string): PendingFile {
    const id = uuidv4();
    const now = new Date().toISOString();
    this.db.prepare(`
      INSERT OR IGNORE INTO pending_files (id, course_id, path, filename, detected_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, courseId, filePath, filename, now);

    const existing = this.db.prepare('SELECT * FROM pending_files WHERE path = ?').get(filePath) as Record<string, unknown>;
    const course = this.db.prepare('SELECT name FROM courses WHERE id = ?').get(courseId) as { name: string };
    return {
      id: existing.id as string,
      course_id: courseId,
      course_name: course.name,
      path: filePath,
      filename,
      detected_at: existing.detected_at as string,
    };
  }

  remove(id: string): void {
    this.db.prepare('DELETE FROM pending_files WHERE id = ?').run(id);
  }

  removeByPath(filePath: string): void {
    this.db.prepare('DELETE FROM pending_files WHERE path = ?').run(filePath);
  }
}
