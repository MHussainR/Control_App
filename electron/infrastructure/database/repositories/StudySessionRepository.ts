import type Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import type { StartSessionInput, StudySession } from '../../../../shared/types.js';
import { asRow, type DbRow } from '../row.js';

export class StudySessionRepository {
  constructor(private db: Database.Database) {}

  list(limit = 50): StudySession[] {
    return this.db.prepare(`
      SELECT s.*, c.name as course_name
      FROM study_sessions s
      LEFT JOIN courses c ON c.id = s.course_id
      ORDER BY s.started_at DESC
      LIMIT ?
    `).all(limit).map(r => this.map(asRow(r)));
  }

  listByCourse(courseId: string, limit = 8): StudySession[] {
    return this.db.prepare(`
      SELECT s.*, c.name as course_name
      FROM study_sessions s
      LEFT JOIN courses c ON c.id = s.course_id
      WHERE s.course_id = ?
      ORDER BY s.started_at DESC
      LIMIT ?
    `).all(courseId, limit).map(r => this.map(asRow(r)));
  }

  getActive(): StudySession | null {
    const row = this.db.prepare(`
      SELECT s.*, c.name as course_name
      FROM study_sessions s
      LEFT JOIN courses c ON c.id = s.course_id
      WHERE s.ended_at IS NULL
      ORDER BY s.started_at DESC
      LIMIT 1
    `).get();
    return row ? this.map(asRow(row)) : null;
  }

  start(input: StartSessionInput): StudySession {
    const active = this.getActive();
    if (active) this.stop(active.id);
    const id = uuidv4();
    const now = new Date().toISOString();
    this.db.prepare(`
      INSERT INTO study_sessions (id, course_id, document_id, note_id, notebook_id, title, started_at, ended_at, duration_seconds, activity_type)
      VALUES (?, ?, ?, ?, ?, ?, ?, NULL, 0, ?)
    `).run(id, input.course_id ?? null, input.document_id ?? null, input.note_id ?? null, input.notebook_id ?? null, input.title ?? null, now, input.activity_type ?? null);
    return this.getById(id)!;
  }

  stop(id: string): StudySession {
    const existing = this.getById(id);
    if (!existing) throw new Error('Session not found');
    if (existing.ended_at) return existing;
    const now = new Date().toISOString();
    let paused = existing.paused_seconds;
    if (existing.is_paused && existing.pause_started_at) {
      paused += Math.max(0, Math.round((Date.parse(now) - Date.parse(existing.pause_started_at)) / 1000));
    }
    const duration = Math.max(0, Math.round((Date.parse(now) - Date.parse(existing.started_at)) / 1000) - paused);
    this.db.prepare('UPDATE study_sessions SET ended_at = ?, duration_seconds = ?, is_paused = 0, pause_started_at = NULL, paused_seconds = ? WHERE id = ?')
      .run(now, duration, paused, id);
    return this.getById(id)!;
  }

  pause(id: string): StudySession {
    const existing = this.getById(id);
    if (!existing || existing.ended_at || existing.is_paused) return existing!;
    const now = new Date().toISOString();
    this.db.prepare('UPDATE study_sessions SET is_paused = 1, pause_started_at = ? WHERE id = ?').run(now, id);
    return this.getById(id)!;
  }

  resume(id: string): StudySession {
    const existing = this.getById(id);
    if (!existing || !existing.is_paused) return existing!;
    const now = new Date().toISOString();
    const extra = existing.pause_started_at
      ? Math.max(0, Math.round((Date.parse(now) - Date.parse(existing.pause_started_at)) / 1000))
      : 0;
    this.db.prepare('UPDATE study_sessions SET is_paused = 0, pause_started_at = NULL, paused_seconds = ? WHERE id = ?')
      .run(existing.paused_seconds + extra, id);
    return this.getById(id)!;
  }

  getById(id: string): StudySession | null {
    const row = this.db.prepare(`
      SELECT s.*, c.name as course_name FROM study_sessions s
      LEFT JOIN courses c ON c.id = s.course_id WHERE s.id = ?
    `).get(id);
    return row ? this.map(asRow(row)) : null;
  }

  private map(row: DbRow): StudySession {
    return {
      id: row.id as string,
      course_id: row.course_id as string | null,
      document_id: row.document_id as string | null,
      note_id: row.note_id as string | null,
      notebook_id: row.notebook_id as string | null,
      title: row.title as string | null,
      started_at: row.started_at as string,
      ended_at: row.ended_at as string | null,
      duration_seconds: row.duration_seconds as number,
      activity_type: (row.activity_type as string | null) ?? null,
      is_paused: Number(row.is_paused ?? 0),
      pause_started_at: (row.pause_started_at as string | null) ?? null,
      paused_seconds: Number(row.paused_seconds ?? 0),
      course_name: (row.course_name as string | null) ?? null,
    };
  }
}
