import { describe, it, expect, beforeEach } from 'vitest';
import { createTestDb } from './helpers/testDb';
import { CourseRepository } from '../electron/infrastructure/database/repositories/CourseRepository';
import { DocumentRepository } from '../electron/infrastructure/database/repositories/DocumentRepository';
import { TaskRepository } from '../electron/infrastructure/database/repositories/TaskRepository';
import { TagRepository } from '../electron/infrastructure/database/repositories/TagRepository';
import { BookmarkRepository } from '../electron/infrastructure/database/repositories/BookmarkRepository';
import { PageNoteRepository } from '../electron/infrastructure/database/repositories/PageNoteRepository';
import { SearchService } from '../electron/application/search/SearchService';

describe('SearchService', () => {
  let search: SearchService;
  let courseId: string;
  let documentId: string;

  beforeEach(() => {
    const db = createTestDb();
    const courses = new CourseRepository(db);
    const documents = new DocumentRepository(db);
    const tasks = new TaskRepository(db);
    const tags = new TagRepository(db);
    const bookmarks = new BookmarkRepository(db);
    const pageNotes = new PageNoteRepository(db);
    search = new SearchService(db);

    const course = courses.create({ name: 'Modern Control Theory', code: 'CSE-501' });
    courseId = course.id;

    const pdf = documents.upsert({
      course_id: courseId,
      path: '/tmp/Lecture_09.pdf',
      filename: 'Lecture_09.pdf',
      extension: '.pdf',
      file_size: 1000,
      modified_at: null,
      mime_type: 'application/pdf',
    });
    documentId = pdf.id;

    documents.upsert({
      course_id: courseId,
      path: '/tmp/controllability_notes.md',
      filename: 'controllability_notes.md',
      extension: '.md',
      file_size: 500,
      modified_at: null,
      mime_type: 'text/markdown',
    });

    tasks.create({
      title: 'Assignment 2',
      course_id: courseId,
      description: 'Analyze controllability of the system',
    });

    const tag = tags.create('controllability', '#2563eb');
    tags.setForDocument(documentId, [tag.id]);
    bookmarks.create(documentId, 12, 'State-space intro', 'Important');
    pageNotes.upsert(documentId, 12, 'Reachable set discussion');
  });

  it('searches filenames', () => {
    const results = search.query('Lecture_09');
    expect(results.some(r => r.type === 'document' && r.title === 'Lecture_09.pdf')).toBe(true);
  });

  it('searches task titles', () => {
    const results = search.query('Assignment');
    expect(results.some(r => r.type === 'task' && r.title === 'Assignment 2')).toBe(true);
  });

  it('searches task descriptions', () => {
    const results = search.query('controllability');
    expect(results.some(r => r.type === 'task')).toBe(true);
    expect(results.some(r => r.type === 'document')).toBe(true);
  });

  it('searches course names', () => {
    const results = search.query('Modern Control');
    expect(results.some(r => r.type === 'course')).toBe(true);
  });

  it('returns empty for blank query', () => {
    expect(search.query('')).toHaveLength(0);
    expect(search.query('   ')).toHaveLength(0);
  });

  it('searches file extensions', () => {
    const results = search.query('.pdf');
    expect(results.some(r => r.type === 'document' && r.title.endsWith('.pdf'))).toBe(true);
  });

  it('searches tags', () => {
    const results = search.query('controllability');
    expect(results.some(r => r.type === 'tag' && r.title === 'controllability')).toBe(true);
  });

  it('searches bookmarks and page notes', () => {
    const bookmarkHits = search.query('State-space');
    expect(bookmarkHits.some(r => r.type === 'bookmark')).toBe(true);
    const pageNoteHits = search.query('Reachable');
    expect(pageNoteHits.some(r => r.type === 'page_note')).toBe(true);
  });
});
