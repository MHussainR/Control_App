import type { BrowserWindow } from 'electron';
import { isBlockedCourseRoot } from '../../infrastructure/security/validate.js';
import fs from 'fs';
import type { CourseRepository } from '../../infrastructure/database/repositories/CourseRepository.js';
import type { DocumentRepository } from '../../infrastructure/database/repositories/DocumentRepository.js';
import { FileScanner } from '../../infrastructure/filesystem/FileScanner.js';
import type { IndexProgress } from '../../../shared/types.js';
import { IPC_CHANNELS } from '../../../shared/ipc.js';

export class IndexingService {
  private scanner = new FileScanner();
  private cancelFlags = new Map<string, boolean>();
  private activeJobs = new Map<string, Promise<void>>();

  constructor(
    private courses: CourseRepository,
    private documents: DocumentRepository,
    private getMainWindow: () => BrowserWindow | null,
  ) {}

  async indexCourse(courseId: string): Promise<void> {
    if (this.activeJobs.has(courseId)) {
      return this.activeJobs.get(courseId)!;
    }

    const job = this.runIndex(courseId);
    this.activeJobs.set(courseId, job);
    try {
      await job;
    } finally {
      this.activeJobs.delete(courseId);
    }
  }

  cancel(courseId: string): void {
    this.cancelFlags.set(courseId, true);
  }

  private async runIndex(courseId: string): Promise<void> {
    this.cancelFlags.set(courseId, false);
    const course = this.courses.getById(courseId);
    if (!course?.root_directory) {
      this.emitProgress({
        course_id: courseId,
        course_name: course?.name ?? 'Unknown',
        current: 0,
        total: 0,
        current_file: '',
        status: 'error',
        error: 'No directory registered for this course',
      });
      return;
    }

    const rootDir = course.root_directory;
    if (isBlockedCourseRoot(rootDir)) {
      this.emitProgress({
        course_id: courseId,
        course_name: course.name,
        current: 0,
        total: 0,
        current_file: '',
        status: 'error',
        error: 'This folder is a system location and cannot be indexed',
      });
      return;
    }
    if (!fs.existsSync(rootDir)) {
      this.emitProgress({
        course_id: courseId,
        course_name: course.name,
        current: 0,
        total: 0,
        current_file: '',
        status: 'error',
        error: `Unable to access directory: ${rootDir}`,
      });
      return;
    }

    try {
      const files = await this.scanner.scanDirectory(
        rootDir,
        (current, total, file) => {
          this.emitProgress({
            course_id: courseId,
            course_name: course.name,
            current,
            total,
            current_file: file,
            status: 'running',
          });
        },
        () => this.cancelFlags.get(courseId) === true,
      );

      if (this.cancelFlags.get(courseId)) {
        this.emitProgress({
          course_id: courseId,
          course_name: course.name,
          current: 0,
          total: 0,
          current_file: '',
          status: 'cancelled',
        });
        return;
      }

      const indexedPaths = new Set<string>();

      for (const file of files) {
        this.documents.upsert({
          course_id: courseId,
          path: file.path,
          filename: file.filename,
          extension: file.extension,
          file_size: file.file_size,
          modified_at: file.modified_at,
          mime_type: file.mime_type,
        });
        indexedPaths.add(file.path);
      }

      // Mark documents no longer present as missing
      const existing = this.documents.list({ course_id: courseId });
      for (const doc of existing) {
        if (!indexedPaths.has(doc.path) && !doc.is_missing) {
          try {
            if (!fs.existsSync(doc.path)) {
              this.documents.markMissingById(doc.id);
            }
          } catch {
            this.documents.markMissingById(doc.id);
          }
        }
      }

      this.emitProgress({
        course_id: courseId,
        course_name: course.name,
        current: files.length,
        total: files.length,
        current_file: '',
        status: 'completed',
      });
    } catch (err) {
      this.emitProgress({
        course_id: courseId,
        course_name: course.name,
        current: 0,
        total: 0,
        current_file: '',
        status: 'error',
        error: err instanceof Error ? err.message : 'Indexing failed',
      });
    }
  }

  private emitProgress(progress: IndexProgress): void {
    const win = this.getMainWindow();
    if (win && !win.isDestroyed()) {
      win.webContents.send(IPC_CHANNELS.INDEX_PROGRESS, progress);
    }
  }
}
