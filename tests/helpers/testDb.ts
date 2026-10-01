import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createTestDb(): Database.Database {
  const db = new Database(':memory:');
  db.pragma('foreign_keys = ON');

  const migrationsDir = path.join(__dirname, '../../electron/infrastructure/database/migrations');
  const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort();

  for (const file of files) {
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
    db.exec(sql);
    const version = parseInt(file.split('_')[0], 10);
    const hasTable = db.prepare(
      `SELECT name FROM sqlite_master WHERE type='table' AND name='schema_migrations'`,
    ).get();
    if (hasTable && !Number.isNaN(version)) {
      db.prepare('INSERT OR IGNORE INTO schema_migrations (version) VALUES (?)').run(version);
    }
  }

  return db;
}
