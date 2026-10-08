import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { createTestDb } from './helpers/testDb';
import { CourseRepository } from '../electron/infrastructure/database/repositories/CourseRepository';
import { DocumentRepository } from '../electron/infrastructure/database/repositories/DocumentRepository';
import { PendingFileRepository } from '../electron/infrastructure/database/repositories/PendingFileRepository';
import { FileWatcherService } from '../electron/infrastructure/watcher/FileWatcherService';

describe('FileWatcherService', () => {
  let tmpDir: string;
  let watcher: FileWatcherService;
  let pending: PendingFileRepository;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'masters-watch-'));
    const db = createTestDb();
    const courses = new CourseRepository(db);
    const documents = new DocumentRepository(db);
    pending = new PendingFileRepository(db);
    watcher = new FileWatcherService(courses, documents, pending, () => null);

    courses.create({ name: 'Watch Test', root_directory: tmpDir });
    watcher.start();
  });

  afterEach(() => {
    watcher.stop();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('detects new files and adds to pending', async () => {
    await new Promise(r => setTimeout(r, 300));
    const newFile = path.join(tmpDir, 'new_lecture.pdf');
    fs.writeFileSync(newFile, '%PDF-1.4');

    await new Promise(r => setTimeout(r, 1200));

    const pendingList = pending.list();
    expect(pendingList.some(p => p.path === newFile)).toBe(true);
  }, 10000);
});
