import { afterEach, describe, expect, it } from 'vitest';
import Database from 'better-sqlite3';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { AppDatabase } from '../electron/infrastructure/database/Database';
import { NotebookRepository } from '../electron/infrastructure/database/repositories/NotebookRepository';

describe('upgrading a 0.1.0 database', () => {
  let dir = '';
  afterEach(() => { if (dir) fs.rmSync(dir, { recursive: true, force: true }); });

  it('keeps existing notebooks, pages and ink, and leaves old pages as continuous canvases', () => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'controldesk-upgrade-'));
    const file = path.join(dir, 'old.sqlite');
    const migrations = path.join(__dirname, '../electron/infrastructure/database/migrations');

    // Build the schema exactly as 0.1.0 shipped it: migrations 001–008.
    const old = new Database(file);
    old.exec("CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY, applied_at TEXT DEFAULT (datetime('now')))");
    for (const name of fs.readdirSync(migrations).sort().filter(f => Number(f.slice(0, 3)) <= 8)) {
      old.exec(fs.readFileSync(path.join(migrations, name), 'utf-8'));
      old.prepare('INSERT OR IGNORE INTO schema_migrations (version) VALUES (?)').run(Number(name.slice(0, 3)));
    }
    old.exec(`
      INSERT INTO notebooks (id, title, course_id, created_at, updated_at) VALUES ('nb', 'My notes', NULL, '2026-01-01', '2026-01-01');
      INSERT INTO notebook_pages (id, notebook_id, title, page_index, content, created_at, updated_at, page_size, background, canvas_height, scroll_offset_y)
        VALUES ('pg', 'nb', 'Lecture 1', 0, 'typed', '2026-01-01', '2026-01-01', 'full', 'ruled', 5000, 0);
      INSERT INTO page_strokes (id, page_id, type, color, width, opacity, data, created_at, updated_at)
        VALUES ('s1', 'pg', 'stroke', '#000', 2, 1, '{"v":1,"points":[]}', '2026-01-01', '2026-01-01');
    `);
    old.close();

    const db = new AppDatabase(file);
    const notebooks = new NotebookRepository(db.connection);
    const [page] = notebooks.listPages('nb');
    expect(page).toMatchObject({ title: 'Lecture 1', content: 'typed', canvas_height: 5000, grid_cols: 0, grid_rows: 0, bg_size: 0 });
    expect(notebooks.listStrokes('pg')).toHaveLength(1);
    expect(notebooks.getById('nb')).toMatchObject({ title: 'My notes', is_course_default: 0 });
    db.close();
  });
});
