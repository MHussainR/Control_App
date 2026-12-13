import { describe, it, expect, afterEach } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { AppDatabase } from '../electron/infrastructure/database/Database.js';

describe('AppDatabase migrations', () => {
  let tmpDir: string;
  let dbPath: string;

  afterEach(() => {
    if (tmpDir && fs.existsSync(tmpDir)) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('bootstraps a fresh database without errors', () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'masters-os-migrate-'));
    dbPath = path.join(tmpDir, 'fresh.sqlite');

    const db = new AppDatabase(dbPath);
    const tables = db.connection.prepare(
      `SELECT name FROM sqlite_master WHERE type='table' ORDER BY name`,
    ).all() as { name: string }[];

    expect(tables.map(t => t.name)).toContain('courses');
    expect(tables.map(t => t.name)).toContain('documents');
    expect(tables.map(t => t.name)).toContain('schema_migrations');

    const version = db.connection.prepare('SELECT MAX(version) as v FROM schema_migrations').get() as { v: number };
    expect(version.v).toBeGreaterThanOrEqual(2);

    const phase2Tables = db.connection.prepare(
      `SELECT name FROM sqlite_master WHERE type='table' AND name IN ('annotations', 'bookmarks', 'page_notes', 'document_reading_state')`,
    ).all() as { name: string }[];
    expect(phase2Tables).toHaveLength(4);
    const notesTable = db.connection.prepare(
      `SELECT name FROM sqlite_master WHERE type='table' AND name='notes'`,
    ).get();
    expect(notesTable).toBeTruthy();

    db.close();
  });

  it('does not re-apply migrations on second open', () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'masters-os-migrate-'));
    dbPath = path.join(tmpDir, 'reopen.sqlite');

    const db1 = new AppDatabase(dbPath);
    db1.close();

    const db2 = new AppDatabase(dbPath);
    const count = db2.connection.prepare('SELECT COUNT(*) as c FROM schema_migrations').get() as { c: number };
    expect(count.c).toBe(11);
    db2.close();
  });
});
