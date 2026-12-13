import fs from 'fs';
import path from 'path';
import type { AppDatabase } from '../../infrastructure/database/Database.js';
import type { CourseRepository } from '../../infrastructure/database/repositories/CourseRepository.js';
import type { DocumentRepository } from '../../infrastructure/database/repositories/DocumentRepository.js';
import type { TaskRepository } from '../../infrastructure/database/repositories/TaskRepository.js';
import type { TagRepository } from '../../infrastructure/database/repositories/TagRepository.js';
import type { AnnotationRepository } from '../../infrastructure/database/repositories/AnnotationRepository.js';
import type { BookmarkRepository } from '../../infrastructure/database/repositories/BookmarkRepository.js';
import type { PageNoteRepository } from '../../infrastructure/database/repositories/PageNoteRepository.js';
import type { ReadingStateRepository } from '../../infrastructure/database/repositories/ReadingStateRepository.js';
import type { NoteRepository } from '../../infrastructure/database/repositories/NoteRepository.js';
import type { NotebookRepository } from '../../infrastructure/database/repositories/NotebookRepository.js';
import type { StudySessionRepository } from '../../infrastructure/database/repositories/StudySessionRepository.js';
import type { ExportData } from '../../../shared/types.js';

export class BackupService {
  constructor(
    private db: AppDatabase,
    private backupDir: string,
    private courses: CourseRepository,
    private documents: DocumentRepository,
    private tasks: TaskRepository,
    private tags: TagRepository,
    private annotations: AnnotationRepository,
    private bookmarks: BookmarkRepository,
    private pageNotes: PageNoteRepository,
    private readingState: ReadingStateRepository,
    private notes: NoteRepository,
    private notebooks: NotebookRepository,
    private sessions: StudySessionRepository,
    private assetsDir: string,
  ) {}

  /**
   * Copies the database, plus the notebook images (imported PDF pages, pasted pictures) that live
   * outside it, into `<backup name>-assets/` next to the database copy.
   */
  async backup(): Promise<string> {
    if (!fs.existsSync(this.backupDir)) {
      fs.mkdirSync(this.backupDir, { recursive: true });
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0]
      + '_' + new Date().toISOString().replace(/[:.]/g, '-').split('T')[1].slice(0, 8);
    const backupPath = path.join(this.backupDir, `masters-os-backup-${timestamp}.sqlite`);

    await this.db.backup(backupPath);
    if (fs.existsSync(this.assetsDir)) {
      await fs.promises.cp(this.assetsDir, backupPath.replace(/\.sqlite$/, '-assets'), { recursive: true });
    }
    return backupPath;
  }

  export(): ExportData {
    const allDocs = this.documents.list();
    const annotations = allDocs.flatMap(d => this.annotations.listByDocument(d.id));
    const bookmarks = allDocs.flatMap(d => this.bookmarks.listByDocument(d.id));
    const pageNotes = allDocs.flatMap(d => this.pageNotes.listByDocument(d.id));
    const readingStates = allDocs
      .map(d => this.readingState.get(d.id))
      .filter((s): s is NonNullable<typeof s> => s !== null);

    return {
      exported_at: new Date().toISOString(),
      courses: this.courses.list(),
      documents: allDocs,
      tasks: this.tasks.list(),
      tags: this.tags.list(),
      annotations,
      bookmarks,
      page_notes: pageNotes,
      reading_states: readingStates,
      notes: this.notes.list(),
      notebooks: this.notebooks.list(),
      study_sessions: this.sessions.list(200),
    };
  }
}
