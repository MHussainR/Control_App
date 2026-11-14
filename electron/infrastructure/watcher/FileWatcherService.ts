import chokidar, { type FSWatcher } from 'chokidar';
import fs from 'fs';
import path from 'path';
import type { BrowserWindow } from 'electron';
import type { CourseRepository } from '../database/repositories/CourseRepository.js';
import type { DocumentRepository } from '../database/repositories/DocumentRepository.js';
import type { PendingFileRepository } from '../database/repositories/PendingFileRepository.js';
import { FileScanner } from '../filesystem/FileScanner.js';
import { isBlockedCourseRoot } from '../security/validate.js';
import { logger } from '../logging/logger.js';
import { IPC_CHANNELS } from '../../../shared/ipc.js';

interface RecentUnlink {
  docId: string;
  courseId: string;
  dir: string;
  at: number;
}

const RENAME_WINDOW_MS = 5000;

export class FileWatcherService {
  private watcher: FSWatcher | null = null;
  private scanner = new FileScanner();
  private watchedDirs = new Map<string, string>();
  private recentUnlinks = new Map<string, RecentUnlink>();

  constructor(
    private courses: CourseRepository,
    private documents: DocumentRepository,
    private pending: PendingFileRepository,
    private getMainWindow: () => BrowserWindow | null,
  ) {}

  start(): void {
    this.refresh();
  }

  refresh(): void {
    if (this.watcher) {
      this.watcher.close();
    }

    this.watchedDirs.clear();
    const courseList = this.courses.list();
    const dirs: string[] = [];

    for (const course of courseList) {
      if (course.root_directory && !isBlockedCourseRoot(course.root_directory) && fs.existsSync(course.root_directory)) {
        dirs.push(course.root_directory);
        this.watchedDirs.set(course.root_directory, course.id);
      }
    }

    if (dirs.length === 0) return;

    this.watcher = chokidar.watch(dirs, {
      ignored: /(^|[/\\])\../,
      persistent: true,
      followSymlinks: false,
      ignorePermissionErrors: true,
      ignoreInitial: true,
      depth: 99,
      awaitWriteFinish: { stabilityThreshold: 500, pollInterval: 100 },
    });

    this.watcher.on('add', (filePath) => this.handleAdd(filePath));
    this.watcher.on('change', (filePath) => this.handleChange(filePath));
    this.watcher.on('unlink', (filePath) => this.handleDelete(filePath));
    this.watcher.on('error', (err) => logger.error('File watcher error', { error: String(err) }));

    logger.info('File watcher started', { directories: dirs.length });
  }

  stop(): void {
    if (this.watcher) {
      this.watcher.close();
      this.watcher = null;
    }
  }

  private findCourseForPath(filePath: string): string | null {
    let bestMatch: { courseId: string; len: number } | null = null;

    for (const [dir, courseId] of this.watchedDirs) {
      if (filePath.startsWith(dir + path.sep) || filePath === dir) {
        if (!bestMatch || dir.length > bestMatch.len) {
          bestMatch = { courseId, len: dir.length };
        }
      }
    }

    return bestMatch?.courseId ?? null;
  }

  private tryHandleRename(filePath: string, courseId: string): boolean {
    const dir = path.dirname(filePath);
    const now = Date.now();
    const key = `${courseId}:${dir}`;

    const recent = this.recentUnlinks.get(key);
    if (!recent || now - recent.at > RENAME_WINDOW_MS) return false;

    this.recentUnlinks.delete(key);

    try {
      const stat = fs.statSync(filePath);
      this.documents.updatePath(recent.docId, filePath, path.basename(filePath), {
        file_size: stat.size,
        modified_at: stat.mtime.toISOString(),
      });
      logger.info('File rename detected', { from: recent.docId, to: filePath });
      return true;
    } catch {
      return false;
    }
  }

  private handleAdd(filePath: string): void {
    if (!this.scanner.isSupported(filePath)) return;

    const courseId = this.findCourseForPath(filePath);
    if (!courseId) return;

    const existing = this.documents.getByPath(filePath);
    if (existing) {
      try {
        const stat = fs.statSync(filePath);
        this.documents.upsert({
          course_id: courseId,
          path: filePath,
          filename: path.basename(filePath),
          extension: path.extname(filePath).toLowerCase() || null,
          file_size: stat.size,
          modified_at: stat.mtime.toISOString(),
          mime_type: existing.mime_type,
        });
      } catch {
        // ignore
      }
      return;
    }

    if (this.tryHandleRename(filePath, courseId)) {
      this.notifyPendingUpdate();
      return;
    }

    this.pending.add(courseId, filePath, path.basename(filePath));
    this.notifyPendingUpdate();
    logger.info('New file detected', { path: filePath, courseId });
  }

  private handleChange(filePath: string): void {
    if (!this.scanner.isSupported(filePath)) return;

    const existing = this.documents.getByPath(filePath);
    if (!existing) return;

    try {
      const stat = fs.statSync(filePath);
      this.documents.upsert({
        course_id: existing.course_id,
        path: filePath,
        filename: path.basename(filePath),
        extension: path.extname(filePath).toLowerCase() || null,
        file_size: stat.size,
        modified_at: stat.mtime.toISOString(),
        mime_type: existing.mime_type,
      });
    } catch {
      this.documents.markMissing(filePath);
    }
  }

  private handleDelete(filePath: string): void {
    const existing = this.documents.getByPath(filePath);
    if (existing) {
      this.documents.markMissing(filePath);
      const dir = path.dirname(filePath);
      const key = `${existing.course_id}:${dir}`;
      this.recentUnlinks.set(key, {
        docId: existing.id,
        courseId: existing.course_id,
        dir,
        at: Date.now(),
      });
      logger.info('File deleted or moved', { path: filePath });
    }
    this.pending.removeByPath(filePath);
    this.notifyPendingUpdate();
  }

  private notifyPendingUpdate(): void {
    const win = this.getMainWindow();
    if (win && !win.isDestroyed()) {
      win.webContents.send(IPC_CHANNELS.PENDING_FILES_CHANGED);
    }
  }
}
