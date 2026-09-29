import type Database from 'better-sqlite3';
import type { SearchResult } from '../../../shared/types.js';

export class SearchService {
  constructor(private db: Database.Database) {}

  query(q: string, limit = 50): SearchResult[] {
    if (!q.trim()) return [];

    const pattern = `%${q.trim()}%`;
    const results: SearchResult[] = [];

    const documents = this.db.prepare(`
      SELECT d.id, d.filename, d.path, c.name as course_name, c.id as course_id
      FROM documents d
      JOIN courses c ON c.id = d.course_id
      WHERE d.filename LIKE ? OR d.path LIKE ? OR d.extension LIKE ?
      ORDER BY d.last_opened_at DESC NULLS LAST
      LIMIT ?
    `).all(pattern, pattern, pattern, limit) as Record<string, string>[];

    for (const doc of documents) {
      results.push({
        id: doc.id,
        type: 'document',
        title: doc.filename,
        subtitle: doc.course_name,
        path: doc.path,
        course_id: doc.course_id,
      });
    }

    const tasks = this.db.prepare(`
      SELECT t.id, t.title, t.description, c.name as course_name, c.id as course_id
      FROM tasks t
      LEFT JOIN courses c ON c.id = t.course_id
      WHERE t.title LIKE ? OR t.description LIKE ?
      LIMIT ?
    `).all(pattern, pattern, limit) as Record<string, string | null>[];

    for (const task of tasks) {
      results.push({
        id: task.id as string,
        type: 'task',
        title: task.title as string,
        subtitle: (task.course_name as string) ?? 'No course',
        course_id: task.course_id as string | undefined,
      });
    }

    const courses = this.db.prepare(`
      SELECT id, name, code
      FROM courses
      WHERE name LIKE ? OR code LIKE ? OR semester LIKE ?
      LIMIT ?
    `).all(pattern, pattern, pattern, limit) as Record<string, string | null>[];

    for (const course of courses) {
      results.push({
        id: course.id as string,
        type: 'course',
        title: course.name as string,
        subtitle: (course.code as string) ?? '',
        course_id: course.id as string,
      });
    }

    return results.slice(0, limit);
  }
}
