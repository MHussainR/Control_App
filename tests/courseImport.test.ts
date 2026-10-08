import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { createTestDb } from './helpers/testDb';
import { CourseRepository } from '../electron/infrastructure/database/repositories/CourseRepository';
import { DocumentRepository } from '../electron/infrastructure/database/repositories/DocumentRepository';
import { IndexingService } from '../electron/application/indexing/IndexingService';
import { CourseImportService } from '../electron/application/courses/CourseImportService';

describe('CourseImportService', () => {
  let tmpDir: string;
  let importService: CourseImportService;

  beforeEach(() => {
    const db = createTestDb();
    const courses = new CourseRepository(db);
    const documents = new DocumentRepository(db);
    const indexing = new IndexingService(courses, documents, () => null);
    importService = new CourseImportService(courses, indexing);

    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'masters-import-'));
    fs.mkdirSync(path.join(tmpDir, 'Convex_Optimization'));
    fs.mkdirSync(path.join(tmpDir, 'Digital_Control'));
    fs.writeFileSync(path.join(tmpDir, 'Convex_Optimization', 'book.pdf'), '%PDF-1.4 test');
    fs.writeFileSync(path.join(tmpDir, 'Digital_Control', 'notes.pdf'), '%PDF-1.4 test');
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('creates a course per subfolder', () => {
    const { created, skipped } = importService.importFromParent(tmpDir);
    expect(created).toHaveLength(2);
    expect(skipped).toHaveLength(0);
    expect(created[0].name).toBe('Convex Optimization');
    expect(created[0].root_directory).toContain('Convex_Optimization');
  });

  it('skips existing course directories', () => {
    importService.importFromParent(tmpDir);
    const second = importService.importFromParent(tmpDir);
    expect(second.created).toHaveLength(0);
    expect(second.skipped).toHaveLength(2);
  });
});
