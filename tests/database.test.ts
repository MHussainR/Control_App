import { describe, it, expect, beforeEach } from 'vitest';
import { createTestDb } from './helpers/testDb';
import { CourseRepository } from '../electron/infrastructure/database/repositories/CourseRepository';
import { TaskRepository } from '../electron/infrastructure/database/repositories/TaskRepository';
import { DocumentRepository } from '../electron/infrastructure/database/repositories/DocumentRepository';

describe('CourseRepository', () => {
  let courses: CourseRepository;

  beforeEach(() => {
    courses = new CourseRepository(createTestDb());
  });

  it('creates a course', () => {
    const course = courses.create({ name: 'Modern Control Theory', code: 'CSE-501', semester: 'Fall 2026' });
    expect(course.name).toBe('Modern Control Theory');
    expect(course.code).toBe('CSE-501');
    expect(course.id).toBeTruthy();
  });

  it('updates a course', () => {
    const course = courses.create({ name: 'Estimation' });
    const updated = courses.update(course.id, { name: 'Estimation and Filtering', code: 'CSE-502' });
    expect(updated.name).toBe('Estimation and Filtering');
    expect(updated.code).toBe('CSE-502');
  });

  it('deletes a course and reports counts', () => {
    const course = courses.create({ name: 'Robotics' });
    const result = courses.delete(course.id);
    expect(result.documents).toBe(0);
    expect(result.tasks_unlinked).toBe(0);
    expect(courses.getById(course.id)).toBeNull();
  });

  it('lists courses with stats', () => {
    courses.create({ name: 'Course A' });
    courses.create({ name: 'Course B' });
    const list = courses.list();
    expect(list).toHaveLength(2);
  });
});

describe('TaskRepository', () => {
  let courses: CourseRepository;
  let tasks: TaskRepository;
  let courseId: string;

  beforeEach(() => {
    const db = createTestDb();
    courses = new CourseRepository(db);
    tasks = new TaskRepository(db);
    courseId = courses.create({ name: 'Test Course' }).id;
  });

  it('creates a task with foreign key to course', () => {
    const task = tasks.create({ title: 'Assignment 3', course_id: courseId, priority: 'high' });
    expect(task.title).toBe('Assignment 3');
    expect(task.priority).toBe('high');
    expect(task.course_id).toBe(courseId);
  });

  it('completes a task', () => {
    const task = tasks.create({ title: 'Read Lecture 9', course_id: courseId });
    const completed = tasks.update(task.id, { status: 'completed' });
    expect(completed.status).toBe('completed');
    expect(completed.completed_at).toBeTruthy();
  });
});

describe('DocumentRepository', () => {
  let courses: CourseRepository;
  let documents: DocumentRepository;
  let courseId: string;

  beforeEach(() => {
    const db = createTestDb();
    courses = new CourseRepository(db);
    documents = new DocumentRepository(db);
    courseId = courses.create({ name: 'Test', root_directory: '/tmp' }).id;
  });

  it('upserts and retrieves documents', () => {
    documents.upsert({
      course_id: courseId,
      path: '/tmp/Lecture_01.pdf',
      filename: 'Lecture_01.pdf',
      extension: '.pdf',
      file_size: 1024,
      modified_at: new Date().toISOString(),
      mime_type: 'application/pdf',
    });

    const list = documents.list({ course_id: courseId });
    expect(list).toHaveLength(1);
    expect(list[0].filename).toBe('Lecture_01.pdf');
  });

  it('marks documents as missing', () => {
    const doc = documents.upsert({
      course_id: courseId,
      path: '/tmp/missing.pdf',
      filename: 'missing.pdf',
      extension: '.pdf',
      file_size: 100,
      modified_at: null,
      mime_type: 'application/pdf',
    });
    documents.markMissingById(doc.id);
    const updated = documents.getById(doc.id);
    expect(updated?.is_missing).toBe(true);
  });
});

describe('Foreign keys', () => {
  it('unlinks tasks when course is deleted', () => {
    const db = createTestDb();
    const courses = new CourseRepository(db);
    const tasks = new TaskRepository(db);
    const courseId = courses.create({ name: 'Temp' }).id;
    const task = tasks.create({ title: 'Assignment', course_id: courseId });

    courses.delete(courseId);
    const updated = tasks.getById(task.id);
    expect(updated?.course_id).toBeNull();
  });

  it('cascades document deletion when course is deleted', () => {
    const db = createTestDb();
    const courses = new CourseRepository(db);
    const documents = new DocumentRepository(db);
    const courseId = courses.create({ name: 'Temp' }).id;

    documents.upsert({
      course_id: courseId,
      path: '/tmp/test.pdf',
      filename: 'test.pdf',
      extension: '.pdf',
      file_size: 100,
      modified_at: null,
      mime_type: 'application/pdf',
    });

    courses.delete(courseId);
    expect(documents.list()).toHaveLength(0);
  });
});
