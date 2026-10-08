import fs from 'fs';
import path from 'path';
import type { CourseRepository } from '../../infrastructure/database/repositories/CourseRepository.js';
import type { IndexingService } from '../indexing/IndexingService.js';
import type { Course } from '../../../shared/types.js';

export interface ImportResult {
  created: Course[];
  skipped: string[];
}

export class CourseImportService {
  constructor(
    private courses: CourseRepository,
    private indexing: IndexingService,
  ) {}

  importFromParent(parentDir: string): ImportResult {
    if (!fs.existsSync(parentDir)) {
      throw new Error(`Directory not found: ${parentDir}`);
    }

    const created: Course[] = [];
    const skipped: string[] = [];
    const entries = fs.readdirSync(parentDir, { withFileTypes: true });

    for (const entry of entries) {
      if (!entry.isDirectory() || entry.name.startsWith('.')) continue;

      const root = path.join(parentDir, entry.name);
      const existing = this.courses.list().find(c => c.root_directory === root);
      if (existing) {
        skipped.push(entry.name);
        continue;
      }

      const name = entry.name.replace(/_/g, ' ').replace(/\b\w/g, ch => ch.toUpperCase());
      const course = this.courses.create({
        name,
        root_directory: root,
        code: entry.name,
      });
      created.push(course);
      void this.indexing.indexCourse(course.id);
    }

    return { created, skipped };
  }
}
