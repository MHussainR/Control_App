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
    const migrationPath = path.join(__dirname, 'migrations', '001_initial.sql');
    const sql = fs.readFileSync(migrationPath, 'utf-8');

    const currentVersion = this.db
      .prepare('SELECT MAX(version) as v FROM schema_migrations')
      .get() as { v: number | null };

    if (currentVersion?.v === null || currentVersion?.v === undefined) {
      this.db.exec(sql);
      this.db.prepare('INSERT INTO schema_migrations (version) VALUES (?)').run(1);
    }
  }

  backup(backupPath: string): void {
    this.db.backup(backupPath);
  }

  close(): void {
    this.db.close();
  }
}
