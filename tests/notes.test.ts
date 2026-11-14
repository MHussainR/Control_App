import { describe, it, expect, beforeEach } from 'vitest';
import { createTestDb } from './helpers/testDb';
import { CourseRepository } from '../electron/infrastructure/database/repositories/CourseRepository';
import { NoteRepository } from '../electron/infrastructure/database/repositories/NoteRepository';
import { NotebookRepository } from '../electron/infrastructure/database/repositories/NotebookRepository';
import { NoteLinkRepository } from '../electron/infrastructure/database/repositories/NoteLinkRepository';
import { StudySessionRepository } from '../electron/infrastructure/database/repositories/StudySessionRepository';
import { SearchService } from '../electron/application/search/SearchService';

describe('Phase 3 notes and study', () => {
  let courseId: string;
  let notes: NoteRepository;
  let notebooks: NotebookRepository;
  let links: NoteLinkRepository;
  let sessions: StudySessionRepository;
  let search: SearchService;

  beforeEach(() => {
    const db = createTestDb();
    const courses = new CourseRepository(db);
    notes = new NoteRepository(db);
    notebooks = new NotebookRepository(db);
    links = new NoteLinkRepository(db);
    sessions = new StudySessionRepository(db);
    search = new SearchService(db);
    courseId = courses.create({ name: 'Systems Theory' }).id;
  });

  it('creates and updates markdown notes', () => {
    const note = notes.create({ title: 'Controllability', content: 'A system is controllable if $rank(C)=n$', course_id: courseId });
    expect(note.type).toBe('markdown');
    const updated = notes.update(note.id, { content: 'Updated' });
    expect(updated.content).toBe('Updated');
    expect(notes.list(courseId)).toHaveLength(1);
  });

  it('creates a notebook with pages and strokes', () => {
    const nb = notebooks.create({ title: 'Lecture Notes', course_id: courseId });
    expect(nb.page_count).toBe(1);
    const pages = notebooks.listPages(nb.id);
    expect(pages[0].canvas_height).toBeGreaterThan(1000);
    notebooks.updatePage(pages[0].id, { content: 'State space review', canvas_height: 4500 });
    notebooks.syncStrokes(pages[0].id, [{
      id: 'stroke-1',
      page_id: pages[0].id,
      type: 'stroke',
      color: '#000',
      width: 2,
      opacity: 1,
      data: JSON.stringify({ points: [{ x: 0.1, y: 0.1 }, { x: 0.2, y: 0.2 }] }),
    }]);
    expect(notebooks.listStrokes(pages[0].id)).toHaveLength(1);
    notebooks.syncStrokes(pages[0].id, [{
      id: 'img-1',
      page_id: pages[0].id,
      type: 'image',
      color: '#000',
      width: 2,
      opacity: 1,
      data: JSON.stringify({ v: 1, x: 0.1, y: 0.1, w: 0.3, h: 0.2, src: 'data:image/png;base64,abc' }),
    }]);
    expect(notebooks.listStrokes(pages[0].id).some(s => s.type === 'image')).toBe(true);
    const second = notebooks.addPage(nb.id, 'Page 2');
    notebooks.reorderPages(nb.id, [second.id, pages[0].id]);
    expect(notebooks.listPages(nb.id)[0].id).toBe(second.id);
  });

  it('persists mixed-note handwriting strokes', () => {
    const note = notes.create({ title: 'Ink note', type: 'mixed' });
    notes.syncStrokes(note.id, [{
      id: 'ns-1',
      page_id: note.id,
      type: 'stroke',
      color: '#111',
      width: 2,
      opacity: 1,
      data: JSON.stringify({ points: [{ x: 0.2, y: 0.3 }] }),
    }]);
    expect(notes.listStrokes(note.id)).toHaveLength(1);
    notes.syncStrokes(note.id, []);
    expect(notes.listStrokes(note.id)).toHaveLength(0);
  });

  it('links notes to documents and lists backlinks', () => {
    const note = notes.create({ title: 'Link test' });
    const link = links.create({ note_id: note.id, target_type: 'document', target_id: 'doc-1', page: 37, snippet: 'x = Ax + Bu' });
    expect(links.listByNote(note.id)).toHaveLength(1);
    expect(links.listBacklinks('document', 'doc-1')[0].id).toBe(link.id);
  });

  it('starts and stops a study session', () => {
    const started = sessions.start({ title: 'Lecture 8', course_id: courseId, activity_type: 'Reading' });
    expect(sessions.getActive()?.id).toBe(started.id);
    expect(started.activity_type).toBe('Reading');
    const paused = sessions.pause(started.id);
    expect(paused.is_paused).toBe(1);
    sessions.resume(started.id);
    const stopped = sessions.stop(started.id);
    expect(stopped.ended_at).toBeTruthy();
    expect(sessions.getActive()).toBeNull();
  });

  it('searches notes and notebooks', () => {
    notes.create({ title: 'Observability', content: 'dual of controllability', course_id: courseId });
    notebooks.create({ title: 'Exam Preparation', course_id: courseId });
    const results = search.query('Observability');
    expect(results.some(r => r.type === 'note')).toBe(true);
    expect(search.query('Exam').some(r => r.type === 'notebook')).toBe(true);
  });
});
