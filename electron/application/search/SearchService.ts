import type Database from 'better-sqlite3';
import type { SearchResult } from '../../../shared/types.js';
import { normalizeSearchQuery, toLikePattern } from '../validation/inputValidation.js';

export class SearchService {
  constructor(private db: Database.Database) {}

  query(rawQuery: string, limit = 50): SearchResult[] {
    const q = normalizeSearchQuery(rawQuery);
    if (!q) return [];

    const pattern = toLikePattern(q);
    const results: SearchResult[] = [];

    const documents = this.db.prepare(`
      SELECT d.id, d.filename, d.path, c.name as course_name, c.id as course_id
      FROM documents d
      JOIN courses c ON c.id = d.course_id
      WHERE d.filename LIKE ? ESCAPE '\\' OR d.path LIKE ? ESCAPE '\\' OR d.extension LIKE ? ESCAPE '\\'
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
      WHERE t.title LIKE ? ESCAPE '\\' OR t.description LIKE ? ESCAPE '\\'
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
      WHERE name LIKE ? ESCAPE '\\' OR code LIKE ? ESCAPE '\\' OR semester LIKE ? ESCAPE '\\'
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

    const notes = this.db.prepare(`
      SELECT n.id, n.title, n.content, c.name as course_name, c.id as course_id
      FROM notes n
      LEFT JOIN courses c ON c.id = n.course_id
      WHERE n.title LIKE ? ESCAPE '\\' OR n.content LIKE ? ESCAPE '\\'
      LIMIT ?
    `).all(pattern, pattern, limit) as Record<string, string | null>[];

    for (const note of notes) {
      results.push({
        id: note.id as string,
        type: 'note',
        title: note.title as string,
        subtitle: (note.course_name as string) ?? 'Note',
        course_id: note.course_id as string | undefined,
      });
    }

    const notebooks = this.db.prepare(`
      SELECT nb.id, nb.title, c.name as course_name, c.id as course_id
      FROM notebooks nb
      LEFT JOIN courses c ON c.id = nb.course_id
      WHERE nb.title LIKE ? ESCAPE '\\'
      LIMIT ?
    `).all(pattern, limit) as Record<string, string | null>[];

    for (const nb of notebooks) {
      results.push({
        id: nb.id as string,
        type: 'notebook',
        title: nb.title as string,
        subtitle: (nb.course_name as string) ?? 'Notebook',
        course_id: nb.course_id as string | undefined,
      });
    }

    const pages = this.db.prepare(`
      SELECT p.id, p.title as page_title, p.page_index, nb.id as notebook_id, nb.title as notebook_title, c.id as course_id, c.name as course_name
      FROM notebook_pages p
      JOIN notebooks nb ON nb.id = p.notebook_id
      LEFT JOIN courses c ON c.id = nb.course_id
      WHERE p.title LIKE ? ESCAPE '\\' OR p.content LIKE ? ESCAPE '\\'
      LIMIT ?
    `).all(pattern, pattern, limit) as Record<string, string | number | null>[];

    for (const page of pages) {
      results.push({
        id: page.id as string,
        type: 'notebook',
        title: `${page.notebook_title} → ${page.page_title}`,
        subtitle: `Page ${Number(page.page_index) + 1}${(page.course_name as string) ? ` · ${page.course_name}` : ''}`,
        course_id: (page.course_id as string) ?? undefined,
        notebook_id: page.notebook_id as string,
      });
    }

    const tagResults = this.db.prepare(`
      SELECT t.id, t.name, COUNT(dt.document_id) as doc_count
      FROM tags t
      LEFT JOIN document_tags dt ON dt.tag_id = t.id
      WHERE t.name LIKE ? ESCAPE '\\'
      GROUP BY t.id
      LIMIT ?
    `).all(pattern, limit) as Record<string, string | number>[];

    for (const tag of tagResults) {
      results.push({
        id: tag.id as string,
        type: 'tag',
        title: tag.name as string,
        subtitle: `${tag.doc_count} document${Number(tag.doc_count) === 1 ? '' : 's'}`,
      });
    }

    const bookmarkResults = this.db.prepare(`
      SELECT b.id, b.title, b.page, d.id as document_id, d.filename, c.name as course_name, c.id as course_id
      FROM bookmarks b
      JOIN documents d ON d.id = b.document_id
      JOIN courses c ON c.id = d.course_id
      WHERE b.title LIKE ? ESCAPE '\\'
      LIMIT ?
    `).all(pattern, limit) as Record<string, string | number>[];

    for (const bookmark of bookmarkResults) {
      results.push({
        id: bookmark.document_id as string,
        type: 'bookmark',
        title: bookmark.title as string,
        subtitle: `${bookmark.filename} · p.${bookmark.page}${bookmark.course_name ? ` · ${bookmark.course_name}` : ''}`,
        course_id: bookmark.course_id as string,
        page: Number(bookmark.page),
      });
    }

    const pageNoteResults = this.db.prepare(`
      SELECT pn.id, pn.content, pn.page, d.id as document_id, d.filename, c.name as course_name, c.id as course_id
      FROM page_notes pn
      JOIN documents d ON d.id = pn.document_id
      JOIN courses c ON c.id = d.course_id
      WHERE pn.content LIKE ? ESCAPE '\\'
      LIMIT ?
    `).all(pattern, limit) as Record<string, string | number | null>[];

    for (const pageNote of pageNoteResults) {
      const excerpt = String(pageNote.content ?? '').replace(/\s+/g, ' ').trim().slice(0, 80);
      results.push({
        id: pageNote.document_id as string,
        type: 'page_note',
        title: excerpt || `Page ${pageNote.page} note`,
        subtitle: `${pageNote.filename} · p.${pageNote.page}${pageNote.course_name ? ` · ${pageNote.course_name}` : ''}`,
        course_id: pageNote.course_id as string,
        page: Number(pageNote.page),
      });
    }

    return results.slice(0, limit);
  }
}
