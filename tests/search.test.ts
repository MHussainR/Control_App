import { describe, it, expect, beforeEach } from 'vitest';
import { createTestDb } from './helpers/testDb';
import { CourseRepository } from '../electron/infrastructure/database/repositories/CourseRepository';
import { DocumentRepository } from '../electron/infrastructure/database/repositories/DocumentRepository';
import { TaskRepository } from '../electron/infrastructure/database/repositories/TaskRepository';
import { SearchService } from '../electron/application/search/SearchService';

describe('SearchService', () => {
  let search: SearchService;
  let courseId: string;

  beforeEach(() => {
    const db = createTestDb();
    const courses = new CourseRepository(db);
    const documents = new DocumentRepository(db);
    const tasks = new TaskRepository(db);
    search = new SearchService(db);

    const course = courses.create({ name: 'Modern Control Theory', code: 'CSE-501' });
    courseId = course.id;

    documents.upsert({
      course_id: courseId,
      path: '/tmp/Lecture_09.pdf',
      filename: 'Lecture_09.pdf',
      extension: '.pdf',
      file_size: 1000,
      modified_at: null,
      mime_type: 'application/pdf',
    });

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
});
