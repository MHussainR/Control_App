import fs from 'fs';
import path from 'path';
import type { AppDatabase } from '../../infrastructure/database/Database.js';
import type { CourseRepository } from '../../infrastructure/database/repositories/CourseRepository.js';
import type { DocumentRepository } from '../../infrastructure/database/repositories/DocumentRepository.js';
import type { TaskRepository } from '../../infrastructure/database/repositories/TaskRepository.js';
import type { TagRepository } from '../../infrastructure/database/repositories/TagRepository.js';
import type { ExportData } from '../../../shared/types.js';

export class BackupService {
  constructor(
    private db: AppDatabase,
    private backupDir: string,
    private courses: CourseRepository,
    private documents: DocumentRepository,
    private tasks: TaskRepository,
    private tags: TagRepository,
  ) {}

  backup(): string {
    if (!fs.existsSync(this.backupDir)) {
      fs.mkdirSync(this.backupDir, { recursive: true });
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0]
      + '_' + new Date().toISOString().replace(/[:.]/g, '-').split('T')[1].slice(0, 8);
    const backupPath = path.join(this.backupDir, `masters-os-backup-${timestamp}.sqlite`);

    this.db.backup(backupPath);
    return backupPath;
  }

  export(): ExportData {
    return {
      exported_at: new Date().toISOString(),
      courses: this.courses.list(),
      documents: this.documents.list(),
      tasks: this.tasks.list(),
      tags: this.tags.list(),
    };
  }
}
