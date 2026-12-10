import { afterEach, describe, expect, it } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { AppDatabase } from '../electron/infrastructure/database/Database';
import { BackupService } from '../electron/application/backup/BackupService';

describe('BackupService.backup', () => {
  let dir = '';
  afterEach(() => { if (dir) fs.rmSync(dir, { recursive: true, force: true }); });

  const makeService = (db: AppDatabase, assets: string) => {
    const unused = null as never;
    return new BackupService(db, path.join(dir, 'backups'), unused, unused, unused, unused, unused, unused, unused, unused, unused, unused, unused, assets);
  };

  it('copies both the database and the notebook images', async () => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'controldesk-backup-'));
    const db = new AppDatabase(path.join(dir, 'live.sqlite'));
    const assets = path.join(dir, 'notebook-assets');
    fs.mkdirSync(path.join(assets, 'nb1'), { recursive: true });
    fs.writeFileSync(path.join(assets, 'nb1', 'page-001.webp'), 'image-bytes');

    const out = await makeService(db, assets).backup();

    expect(fs.statSync(out).size).toBeGreaterThan(0);
    const copied = path.join(out.replace(/\.sqlite$/, '-assets'), 'nb1', 'page-001.webp');
    expect(fs.readFileSync(copied, 'utf-8')).toBe('image-bytes');
    db.close();
  });

  it('works when no notebook images exist yet', async () => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'controldesk-backup-'));
    const db = new AppDatabase(path.join(dir, 'live.sqlite'));
    const out = await makeService(db, path.join(dir, 'missing')).backup();
    expect(fs.existsSync(out)).toBe(true);
    db.close();
  });
});
