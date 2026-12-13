import { describe, it, expect, beforeEach } from 'vitest';
import { createTestDb } from './helpers/testDb';
import { CourseRepository } from '../electron/infrastructure/database/repositories/CourseRepository';
import { DocumentRepository } from '../electron/infrastructure/database/repositories/DocumentRepository';
import { NotebookRepository } from '../electron/infrastructure/database/repositories/NotebookRepository';

describe('course default notebook', () => {
  let courses: CourseRepository;
  let documents: DocumentRepository;
  let notebooks: NotebookRepository;

  beforeEach(() => {
    const db = createTestDb();
    courses = new CourseRepository(db);
    documents = new DocumentRepository(db);
    notebooks = new NotebookRepository(db);
  });

  it('creates one notebook per course and reuses it', () => {
    const course = courses.create({ name: 'Optimal Control' });
    const first = notebooks.ensureCourseNotebook(course.id, course.name);
    const again = notebooks.ensureCourseNotebook(course.id, course.name);
    expect(first.id).toBe(again.id);
    expect(first.is_course_default).toBe(1);
    expect(first.course_id).toBe(course.id);
    expect(first.title).toBe('Optimal Control Notebook');
    expect(notebooks.listPages(first.id)).toHaveLength(1);
  });

  it('gives different courses different notebooks', () => {
    const a = courses.create({ name: 'A' });
    const b = courses.create({ name: 'B' });
    expect(notebooks.ensureCourseNotebook(a.id, 'A').id).not.toBe(notebooks.ensureCourseNotebook(b.id, 'B').id);
  });

  it('stops being the default once moved to another course', () => {
    const a = courses.create({ name: 'A' });
    const b = courses.create({ name: 'B' });
    const nb = notebooks.ensureCourseNotebook(a.id, 'A');
    notebooks.update(nb.id, { course_id: b.id });
    expect(notebooks.getCourseNotebook(a.id)).toBeNull();
    expect(notebooks.ensureCourseNotebook(a.id, 'A').id).not.toBe(nb.id);
  });

  it('adds PDFs as pages and finds them again by document', () => {
    const course = courses.create({ name: 'Signals' });
    const doc = documents.upsert({
      course_id: course.id, path: '/tmp/lecture1.pdf', filename: 'lecture1.pdf', extension: '.pdf',
      file_size: 1, modified_at: null, mime_type: 'application/pdf',
    });
    const nb = notebooks.ensureCourseNotebook(course.id, course.name);
    const page = notebooks.addPdfPage(nb.id, 'lecture1', doc.id);
    expect(notebooks.listPages(nb.id)).toHaveLength(2);
    expect(notebooks.findPageBySourceDocument(doc.id)?.id).toBe(page.id);
    notebooks.removePage(page.id);
    expect(notebooks.findPageBySourceDocument(doc.id)).toBeNull();
  });
});

describe('notebook sheet grid', () => {
  it('new pages start as 3 sheets wide and can be expanded or made legacy', () => {
    const db = createTestDb();
    const courses = new CourseRepository(db);
    const notebooks = new NotebookRepository(db);
    const nb = notebooks.ensureCourseNotebook(courses.create({ name: 'X' }).id, 'X');
    const page = notebooks.listPages(nb.id)[0];
    expect([page.grid_cols, page.grid_rows, page.page_size]).toEqual([3, 1, 'a4']);
    expect(notebooks.updatePage(page.id, { grid_cols: 4, grid_rows: 2 }).grid_cols).toBe(4);
    expect(notebooks.updatePage(page.id, { grid_cols: 999 }).grid_cols).toBe(8);
    expect(notebooks.updatePage(page.id, { grid_cols: 0, grid_rows: 0 }).grid_cols).toBe(0);
  });
});

describe('notebook background size', () => {
  it('defaults to 0, accepts a spacing, clamps it and resets', () => {
    const db = createTestDb();
    const notebooks = new NotebookRepository(db);
    const nb = notebooks.ensureCourseNotebook(new CourseRepository(db).create({ name: 'Y' }).id, 'Y');
    const page = notebooks.listPages(nb.id)[0];
    expect(page.bg_size).toBe(0);
    expect(notebooks.updatePage(page.id, { bg_size: 36 }).bg_size).toBe(36);
    expect(notebooks.updatePage(page.id, { bg_size: 3 }).bg_size).toBe(10);
    expect(notebooks.updatePage(page.id, { bg_size: 5000 }).bg_size).toBe(80);
    expect(notebooks.updatePage(page.id, { title: 'renamed' }).bg_size).toBe(80);
    expect(notebooks.updatePage(page.id, { bg_size: 0 }).bg_size).toBe(0);
  });
});
