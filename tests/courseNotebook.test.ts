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
