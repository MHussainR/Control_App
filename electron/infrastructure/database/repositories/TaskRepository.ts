import type Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import type { CreateTaskInput, Task, TaskWithCourse, UpdateTaskInput } from '../../../../shared/types.js';
import { validateTaskCreate, validateTaskUpdate } from '../../../application/validation/inputValidation.js';
import { asRow, type DbRow } from '../row.js';

export class TaskRepository {
  constructor(private db: Database.Database) {}

  list(filter?: string): TaskWithCourse[] {
    const now = new Date().toISOString().split('T')[0];
    let where = '';
    const params: unknown[] = [];

    switch (filter) {
      case 'today':
        where = "WHERE t.due_date = ? AND t.status NOT IN ('completed', 'cancelled')";
        params.push(now);
        break;
      case 'upcoming':
        where = "WHERE t.due_date > ? AND t.status NOT IN ('completed', 'cancelled')";
        params.push(now);
        break;
      case 'overdue':
        where = "WHERE t.due_date < ? AND t.status NOT IN ('completed', 'cancelled')";
        params.push(now);
        break;
      case 'completed':
        where = "WHERE t.status = 'completed'";
        break;
      default:
        where = "WHERE t.status NOT IN ('cancelled')";
    }

    return this.db.prepare(`
      SELECT t.*, c.name as course_name
      FROM tasks t
      LEFT JOIN courses c ON c.id = t.course_id
      ${where}
      ORDER BY
        CASE t.priority WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 WHEN 'normal' THEN 2 ELSE 3 END,
        t.due_date ASC NULLS LAST,
        t.created_at DESC
    `).all(...params).map(row => this.mapWithCourse(asRow(row)));
  }

  getById(id: string): TaskWithCourse | null {
    const row = this.db.prepare(`
      SELECT t.*, c.name as course_name
      FROM tasks t
      LEFT JOIN courses c ON c.id = t.course_id
      WHERE t.id = ?
    `).get(id);
    return row ? this.mapWithCourse(asRow(row)) : null;
  }

  create(rawInput: CreateTaskInput): Task {
    const input = validateTaskCreate(rawInput);
    const id = uuidv4();
    const now = new Date().toISOString();
    this.db.prepare(`
      INSERT INTO tasks (id, course_id, title, description, status, priority, due_date, created_at, updated_at, document_id, note_id, page)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      input.course_id ?? null,
      input.title,
      input.description ?? null,
      input.status ?? 'todo',
      input.priority ?? 'normal',
      input.due_date ?? null,
      now,
      now,
      input.document_id ?? null,
      input.note_id ?? null,
      input.page ?? null,
    );
    return this.getById(id)!;
  }

  update(id: string, rawInput: UpdateTaskInput): Task {
    const input = validateTaskUpdate(rawInput);
    const existing = this.getById(id);
    if (!existing) throw new Error(`Task not found: ${id}`);

    const now = new Date().toISOString();
    const status = input.status ?? existing.status;
    const completedAt = status === 'completed'
      ? (existing.completed_at ?? now)
      : (input.status && input.status !== 'completed' ? null : existing.completed_at);

    this.db.prepare(`
      UPDATE tasks SET
        course_id = ?, title = ?, description = ?, status = ?,
        priority = ?, due_date = ?, updated_at = ?, completed_at = ?,
        document_id = ?, note_id = ?, page = ?
      WHERE id = ?
    `).run(
      input.course_id !== undefined ? input.course_id : existing.course_id,
      input.title ?? existing.title,
      input.description !== undefined ? input.description : existing.description,
      status,
      input.priority ?? existing.priority,
      input.due_date !== undefined ? input.due_date : existing.due_date,
      now,
      completedAt,
      input.document_id !== undefined ? input.document_id : existing.document_id,
      input.note_id !== undefined ? input.note_id : existing.note_id,
      input.page !== undefined ? input.page : existing.page,
      id,
    );
    return this.getById(id)!;
  }

  delete(id: string): void {
    this.db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
  }

  getUpcoming(limit = 5): TaskWithCourse[] {
    const now = new Date().toISOString().split('T')[0];
    return this.db.prepare(`
      SELECT t.*, c.name as course_name
      FROM tasks t
      LEFT JOIN courses c ON c.id = t.course_id
      WHERE t.status NOT IN ('completed', 'cancelled')
        AND (t.due_date IS NULL OR t.due_date >= ?)
      ORDER BY t.due_date ASC NULLS LAST,
        CASE t.priority WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 WHEN 'normal' THEN 2 ELSE 3 END
      LIMIT ?
    `).all(now, limit).map(row => this.mapWithCourse(asRow(row)));
  }

  getOverdue(): TaskWithCourse[] {
    const now = new Date().toISOString().split('T')[0];
    return this.db.prepare(`
      SELECT t.*, c.name as course_name
      FROM tasks t
      LEFT JOIN courses c ON c.id = t.course_id
      WHERE t.status NOT IN ('completed', 'cancelled')
        AND t.due_date < ?
      ORDER BY t.due_date ASC
    `).all(now).map(row => this.mapWithCourse(asRow(row)));
  }

  getByCourse(courseId: string, limit = 5): TaskWithCourse[] {
    return this.db.prepare(`
      SELECT t.*, c.name as course_name
      FROM tasks t
      LEFT JOIN courses c ON c.id = t.course_id
      WHERE t.course_id = ? AND t.status NOT IN ('completed', 'cancelled')
      ORDER BY t.due_date ASC NULLS LAST
      LIMIT ?
    `).all(courseId, limit).map(row => this.mapWithCourse(asRow(row)));
  }

  private mapWithCourse(row: DbRow): TaskWithCourse {
    return {
      id: row.id as string,
      course_id: row.course_id as string | null,
      title: row.title as string,
      description: row.description as string | null,
      status: row.status as Task['status'],
      priority: row.priority as Task['priority'],
      due_date: row.due_date as string | null,
      created_at: row.created_at as string,
      updated_at: row.updated_at as string,
      completed_at: row.completed_at as string | null,
      document_id: (row.document_id as string | null) ?? null,
      note_id: (row.note_id as string | null) ?? null,
      page: (row.page as number | null) ?? null,
      course_name: row.course_name as string | null,
    };
  }
}
