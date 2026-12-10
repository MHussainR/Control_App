import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export class AppDatabase {
  private db: Database.Database;

  constructor(dbPath: string) {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    this.db = new Database(dbPath);
    this.db.pragma('journal_mode = WAL');
    this.db.pragma('foreign_keys = ON');
    this.runMigrations();
  }

  get connection(): Database.Database {
    return this.db;
  }

  private runMigrations(): void {
    const migrationsDir = path.join(__dirname, 'migrations');
    const tableExists = this.db.prepare(
      `SELECT name FROM sqlite_master WHERE type='table' AND name='schema_migrations'`,
    ).get();

    let currentVersion = 0;
    if (tableExists) {
      const row = this.db.prepare('SELECT MAX(version) as v FROM schema_migrations').get() as { v: number | null };
      currentVersion = row?.v ?? 0;
    }

    const files = fs.readdirSync(migrationsDir)
      .filter(f => f.endsWith('.sql'))
      .sort();

    for (const file of files) {
      const version = parseInt(file.split('_')[0], 10);
      if (Number.isNaN(version) || version <= currentVersion) continue;

      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
      this.db.exec(sql);

      const hasMigrationsTable = this.db.prepare(
        `SELECT name FROM sqlite_master WHERE type='table' AND name='schema_migrations'`,
      ).get();

      if (hasMigrationsTable) {
        this.db.prepare('INSERT OR IGNORE INTO schema_migrations (version) VALUES (?)').run(version);
      }

      currentVersion = version;
    }
  }

  async backup(backupPath: string): Promise<void> {
    await this.db.backup(backupPath);
  }

  close(): void {
    this.db.close();
  }
}
