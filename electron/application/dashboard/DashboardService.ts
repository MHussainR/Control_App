import type { CourseRepository } from '../../infrastructure/database/repositories/CourseRepository.js';
import type { DocumentRepository } from '../../infrastructure/database/repositories/DocumentRepository.js';
import type { TaskRepository } from '../../infrastructure/database/repositories/TaskRepository.js';
import type { PendingFileRepository } from '../../infrastructure/database/repositories/PendingFileRepository.js';
import type { NoteRepository } from '../../infrastructure/database/repositories/NoteRepository.js';
import type { StudySessionRepository } from '../../infrastructure/database/repositories/StudySessionRepository.js';
import type { DashboardData } from '../../../shared/types.js';

export class DashboardService {
  constructor(
    private courses: CourseRepository,
    private documents: DocumentRepository,
    private tasks: TaskRepository,
    private pending: PendingFileRepository,
    private notes: NoteRepository,
    private sessions: StudySessionRepository,
  ) {}

  get(): DashboardData {
    const hour = new Date().getHours();
    let greeting = 'Good evening.';
    if (hour < 12) greeting = 'Good morning.';
    else if (hour < 17) greeting = 'Good afternoon.';

    return {
      greeting,
      courses: this.courses.list(),
      upcoming_tasks: this.tasks.getUpcoming(5),
      overdue_tasks: this.tasks.getOverdue(),
      recent_documents: this.documents.getRecent(8),
      pending_files: this.pending.list(),
      recent_notes: this.notes.getRecent(6),
      active_session: this.sessions.getActive(),
    };
  }
}
