import type Database from 'better-sqlite3';
import { validateCourseCreate, validateCourseUpdate } from '../../../application/validation/inputValidation.js';
import { v4 as uuidv4 } from 'uuid';
import type { Course, CourseWithStats, CreateCourseInput, UpdateCourseInput } from '../../../../shared/types.js';
import { asRow, type DbRow } from '../row.js';

export class CourseRepository {
  constructor(private db: Database.Database) {}

  list(): CourseWithStats[] {
    return this.db.prepare(`
      SELECT c.*,
        (SELECT COUNT(*) FROM documents d WHERE d.course_id = c.id AND d.is_missing = 0) as document_count,
        (SELECT COUNT(*) FROM tasks t WHERE t.course_id = c.id) as task_count,
        (SELECT COUNT(*) FROM tasks t WHERE t.course_id = c.id AND t.status NOT IN ('completed', 'cancelled')) as open_task_count
      FROM courses c
      WHERE c.archived = 0
      ORDER BY c.name ASC
    `).all().map(row => this.mapWithStats(asRow(row)));
  }

  getById(id: string): CourseWithStats | null {
    const row = this.db.prepare(`
      SELECT c.*,
        (SELECT COUNT(*) FROM documents d WHERE d.course_id = c.id AND d.is_missing = 0) as document_count,
        (SELECT COUNT(*) FROM tasks t WHERE t.course_id = c.id) as task_count,
        (SELECT COUNT(*) FROM tasks t WHERE t.course_id = c.id AND t.status NOT IN ('completed', 'cancelled')) as open_task_count
      FROM courses c WHERE c.id = ?
    `).get(id);
    return row ? this.mapWithStats(asRow(row)) : null;
  }

  create(rawInput: CreateCourseInput): Course {
    const input = validateCourseCreate(rawInput);
    const id = uuidv4();
    const now = new Date().toISOString();
    this.db.prepare(`
      INSERT INTO courses (id, name, code, semester, description, color, icon, root_directory, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      input.name,
      input.code ?? null,
      input.semester ?? null,
      input.description ?? null,
      input.color ?? '#3b82f6',
      input.icon ?? null,
      input.root_directory ?? null,
      now,
      now,
    );
    return this.getById(id)!;
  }

  update(id: string, rawInput: UpdateCourseInput): Course {
    const input = validateCourseUpdate(rawInput);
    const existing = this.getById(id);
    if (!existing) throw new Error(`Course not found: ${id}`);

    const now = new Date().toISOString();
    this.db.prepare(`
      UPDATE courses SET
        name = ?, code = ?, semester = ?, description = ?,
        color = ?, icon = ?, root_directory = ?, archived = ?, updated_at = ?
      WHERE id = ?
    `).run(
      input.name ?? existing.name,
      input.code !== undefined ? input.code : existing.code,
      input.semester !== undefined ? input.semester : existing.semester,
      input.description !== undefined ? input.description : existing.description,
      input.color ?? existing.color,
      input.icon !== undefined ? input.icon : existing.icon,
      input.root_directory !== undefined ? input.root_directory : existing.root_directory,
      input.archived !== undefined ? (input.archived ? 1 : 0) : (existing.archived ? 1 : 0),
      now,
      id,
    );
    return this.getById(id)!;
  }

  delete(id: string): { documents: number; tasks_unlinked: number } {
    const docCount = (this.db.prepare('SELECT COUNT(*) as c FROM documents WHERE course_id = ?').get(id) as { c: number }).c;
    const taskCount = (this.db.prepare('SELECT COUNT(*) as c FROM tasks WHERE course_id = ?').get(id) as { c: number }).c;
    this.db.prepare('DELETE FROM courses WHERE id = ?').run(id);
    return { documents: docCount, tasks_unlinked: taskCount };
  }

  private mapWithStats(row: DbRow): CourseWithStats {
    return {
      id: row.id as string,
      name: row.name as string,
      code: row.code as string | null,
      semester: row.semester as string | null,
      description: row.description as string | null,
      color: row.color as string,
      icon: row.icon as string | null,
      root_directory: row.root_directory as string | null,
      created_at: row.created_at as string,
      updated_at: row.updated_at as string,
      archived: Boolean(row.archived),
      document_count: row.document_count as number,
      task_count: row.task_count as number,
      open_task_count: row.open_task_count as number,
    };
  }
}
