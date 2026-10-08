import { describe, it, expect, beforeEach } from 'vitest';
import { createTestDb } from './helpers/testDb';
import { CourseRepository } from '../electron/infrastructure/database/repositories/CourseRepository';
import { DocumentRepository } from '../electron/infrastructure/database/repositories/DocumentRepository';
import { AnnotationRepository } from '../electron/infrastructure/database/repositories/AnnotationRepository';
import { ReadingStateRepository } from '../electron/infrastructure/database/repositories/ReadingStateRepository';
import { BookmarkRepository } from '../electron/infrastructure/database/repositories/BookmarkRepository';
import { PageNoteRepository } from '../electron/infrastructure/database/repositories/PageNoteRepository';

describe('Phase 2 repositories', () => {
  let courseId: string;
  let documentId: string;
  let annotations: AnnotationRepository;
  let readingState: ReadingStateRepository;
  let bookmarks: BookmarkRepository;
  let pageNotes: PageNoteRepository;

  beforeEach(() => {
    const db = createTestDb();
    const courses = new CourseRepository(db);
    const documents = new DocumentRepository(db);
    annotations = new AnnotationRepository(db);
    readingState = new ReadingStateRepository(db);
    bookmarks = new BookmarkRepository(db);
    pageNotes = new PageNoteRepository(db);

    courseId = courses.create({ name: 'Control' }).id;
    documentId = documents.upsert({
      course_id: courseId,
      path: '/tmp/lecture.pdf',
      filename: 'lecture.pdf',
      extension: '.pdf',
      file_size: 1000,
      modified_at: null,
      mime_type: 'application/pdf',
    }).id;
  });

  it('saves and lists annotations', () => {
    annotations.upsert({
      document_id: documentId,
      page: 1,
      type: 'stroke',
      color: '#2563eb',
      width: 2,
      opacity: 1,
      data: JSON.stringify({ points: [{ x: 0.1, y: 0.2 }, { x: 0.3, y: 0.4 }] }),
    });
    const list = annotations.listByDocument(documentId);
    expect(list).toHaveLength(1);
    expect(list[0].type).toBe('stroke');
  });

  it('persists reading state', () => {
    readingState.upsert({
      document_id: documentId,
      last_page: 37,
      zoom_level: 1.25,
      scroll_x: 0,
      scroll_y: 100,
    });
    const state = readingState.get(documentId);
    expect(state?.last_page).toBe(37);
    expect(state?.zoom_level).toBe(1.25);
  });

  it('creates bookmarks', () => {
    const bm = bookmarks.create(documentId, 14, 'Important derivation', 'Review this');
    expect(bm.page).toBe(14);
    expect(bookmarks.listByDocument(documentId)).toHaveLength(1);
  });

  it('upserts page notes', () => {
    pageNotes.upsert(documentId, 5, 'Professor skipped derivation');
    const note = pageNotes.get(documentId, 5);
    expect(note?.content).toBe('Professor skipped derivation');
    pageNotes.upsert(documentId, 5, 'Updated note');
    expect(pageNotes.get(documentId, 5)?.content).toBe('Updated note');
  });

  it('syncDocument removes orphan annotations on undo', () => {
    const a1 = annotations.upsert({
      id: 'ann-1',
      document_id: documentId,
      page: 1,
      type: 'stroke',
      color: '#000',
      width: 2,
      opacity: 1,
      data: JSON.stringify({ points: [{ x: 0.1, y: 0.2, p: 0.5 }] }),
    });
    const a2 = annotations.upsert({
      id: 'ann-2',
      document_id: documentId,
      page: 1,
      type: 'stroke',
      color: '#000',
      width: 2,
      opacity: 1,
      data: JSON.stringify({ points: [{ x: 0.2, y: 0.3, p: 0.5 }] }),
    });
    expect(annotations.listByDocument(documentId)).toHaveLength(2);

    annotations.syncDocument(documentId, [{
      id: a1.id,
      document_id: documentId,
      page: 1,
      type: 'stroke',
      color: '#000',
      width: 2,
      opacity: 1,
      data: a1.data,
    }]);

    const remaining = annotations.listByDocument(documentId);
    expect(remaining).toHaveLength(1);
    expect(remaining[0].id).toBe('ann-1');
  });
});
