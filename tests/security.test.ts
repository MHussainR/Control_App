import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { NotebookAssetService } from '../electron/application/notebooks/NotebookAssetService';
import {
  isBlockedCourseRoot,
  isPathInside,
  isSafeAssetFilename,
  isSafeExternalUrl,
  isSafeId,
  friendlyError,
} from '../electron/infrastructure/security/validate';
import {
  normalizeDueDate,
  normalizeSearchQuery,
  sanitizeSettingsPatch,
  toLikePattern,
  validateCourseCreate,
  validateTaskCreate,
} from '../electron/application/validation/inputValidation';
import { FileScanner } from '../electron/infrastructure/filesystem/FileScanner';

describe('path and id validation', () => {
  it('accepts app-generated ids and rejects traversal', () => {
    expect(isSafeId('3f2c9a1e-8d1b-4c6e-9b0a-0d1e2f3a4b5c')).toBe(true);
    for (const bad of ['', '..', '../x', 'a/b', 'a\\b', '.', 'x y', 'a'.repeat(101), 5, null, undefined]) {
      expect(isSafeId(bad as unknown)).toBe(false);
    }
  });

  it('only allows image asset filenames', () => {
    expect(isSafeAssetFilename('page-001.webp')).toBe(true);
    expect(isSafeAssetFilename('../etc/passwd')).toBe(false);
    expect(isSafeAssetFilename('page-001.webp/../../x.txt')).toBe(false);
    expect(isSafeAssetFilename('passwd')).toBe(false);
    expect(isSafeAssetFilename('.hidden.png')).toBe(false);
  });

  it('isPathInside detects escapes', () => {
    expect(isPathInside('/a/b', '/a/b/c')).toBe(true);
    expect(isPathInside('/a/b', '/a/b')).toBe(true);
    expect(isPathInside('/a/b', '/a/bc')).toBe(false);
    expect(isPathInside('/a/b', '/a/b/../c')).toBe(false);
  });

  it('blocks system folders as course roots', () => {
    for (const d of ['/', '/proc', '/proc/self', '/sys/kernel', '/dev', '/etc', '/usr/lib']) {
      expect(isBlockedCourseRoot(d)).toBe(true);
    }
    expect(isBlockedCourseRoot('/home/user/Masters')).toBe(false);
    expect(isBlockedCourseRoot('/run/media/user/disk')).toBe(false);
  });

  it('only allows http(s) and mailto external links', () => {
    expect(isSafeExternalUrl('https://example.com')).toBe(true);
    expect(isSafeExternalUrl('mailto:a@b.c')).toBe(true);
    for (const bad of ['file:///etc/passwd', 'javascript:alert(1)', 'smb://host/x', 'mastersos://pdf/1', 'not a url']) {
      expect(isSafeExternalUrl(bad)).toBe(false);
    }
  });

  it('hides raw database errors from users', () => {
    expect(friendlyError(new Error('CHECK constraint failed: priority IN (...)')).message).toBe('Some of the values provided are not valid.');
    expect(friendlyError(new Error('FOREIGN KEY constraint failed')).message).toMatch(/no longer exists/);
    expect(friendlyError(new Error('SqliteError: disk I/O')).message).not.toMatch(/Sqlite/);
    expect(friendlyError(new Error('Folder not found: /x')).message).toBe('Folder not found: /x');
  });
});

describe('NotebookAssetService', () => {
  let root: string;
  let svc: NotebookAssetService;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'assets-'));
    svc = new NotebookAssetService(path.join(root, 'notebook-assets'));
  });
  afterEach(() => fs.rmSync(root, { recursive: true, force: true }));

  it('saves and resolves a normal page image', () => {
    const name = svc.savePageImage('nb-1', 1, new Uint8Array([1, 2, 3]), 'webp');
    expect(name).toBe('page-001.webp');
    expect(svc.resolveAssetPath('nb-1', name)).not.toBeNull();
  });

  it('rejects traversal in notebook id', () => {
    expect(() => svc.savePageImage('../../evil', 1, new Uint8Array([1]))).toThrow();
    expect(() => svc.deleteNotebookAssets('../..')).toThrow();
    expect(svc.resolveAssetPath('../../../etc', 'passwd')).toBeNull();
  });

  it('rejects traversal or unknown extensions in ext', () => {
    expect(() => svc.savePageImage('nb-1', 1, new Uint8Array([1]), 'webp/../../../escaped.txt')).toThrow();
    expect(() => svc.savePageImage('nb-1', 1, new Uint8Array([1]), 'html')).toThrow();
    expect(fs.existsSync(path.join(root, 'escaped.txt'))).toBe(false);
  });

  it('never deletes outside its root', () => {
    const victim = path.join(root, 'victim');
    fs.mkdirSync(victim);
    fs.writeFileSync(path.join(victim, 'keep.txt'), 'x');
    expect(() => svc.deleteNotebookAssets('../victim')).toThrow();
    expect(fs.existsSync(path.join(victim, 'keep.txt'))).toBe(true);
  });

  it('rejects bad page numbers and empty data', () => {
    expect(() => svc.savePageImage('nb-1', 0, new Uint8Array([1]))).toThrow();
    expect(() => svc.savePageImage('nb-1', 1.5, new Uint8Array([1]))).toThrow();
    expect(() => svc.savePageImage('nb-1', 1, new Uint8Array(0))).toThrow();
  });
});

describe('input validation', () => {
  it('rejects empty course names and trims', () => {
    expect(() => validateCourseCreate({ name: '' })).toThrow();
    expect(() => validateCourseCreate({ name: '   ' })).toThrow();
    expect(validateCourseCreate({ name: '  Control  ' }).name).toBe('Control');
  });

  it('validates tasks', () => {
    expect(() => validateTaskCreate({ title: '' })).toThrow();
    expect(() => validateTaskCreate({ title: 'x', due_date: 'not-a-date' })).toThrow();
    expect(() => validateTaskCreate({ title: 'x', due_date: '2026-02-31' })).toThrow();
    expect(() => validateTaskCreate({ title: 'x', priority: 'urgent!!' as never })).toThrow();
    expect(() => validateTaskCreate({ title: 'x', page: -1 })).toThrow();
    expect(validateTaskCreate({ title: ' ok ', due_date: '2026-12-01' }).title).toBe('ok');
    expect(normalizeDueDate(null)).toBeNull();
  });

  it('sanitizes settings patches', () => {
    const out = sanitizeSettingsPatch({ window_width: -5, window_height: 99999999, theme: 'evil' as never, evil: 1 } as never);
    expect(out.window_width).toBe(900);
    expect(out.window_height).toBe(10000);
    expect(out.theme).toBeUndefined();
    expect((out as Record<string, unknown>).evil).toBeUndefined();
    expect(sanitizeSettingsPatch({ theme: 'dark', sidebar_collapsed: true })).toEqual({ theme: 'dark', sidebar_collapsed: true });
  });

  it('normalizes search queries safely', () => {
    expect(normalizeSearchQuery(null)).toBe('');
    expect(normalizeSearchQuery('a'.repeat(5000))).toHaveLength(200);
    expect(toLikePattern('50%_x')).toBe('%50\\%\\_x%');
  });
});

describe('FileScanner safety', () => {
  let dir: string;
  beforeEach(() => { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'scan-')); });
  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

  it('survives symlink loops', async () => {
    fs.mkdirSync(path.join(dir, 'a'));
    fs.writeFileSync(path.join(dir, 'a', 'n.md'), 'x');
    fs.symlinkSync(dir, path.join(dir, 'a', 'loop'));
    const files = await new FileScanner().scanDirectory(dir);
    expect(files.map(f => f.filename)).toEqual(['n.md']);
  });

  it('does not descend into pseudo filesystems through symlinks', async () => {
    fs.writeFileSync(path.join(dir, 'n.md'), 'x');
    fs.symlinkSync('/proc/self', path.join(dir, 'proc-link'));
    const started = Date.now();
    const files = await new FileScanner().scanDirectory(dir);
    expect(Date.now() - started).toBeLessThan(5000);
    expect(files.map(f => f.filename)).toEqual(['n.md']);
  });
});

import { createTestDb } from './helpers/testDb';
import { NotebookRepository } from '../electron/infrastructure/database/repositories/NotebookRepository';
import { CourseRepository } from '../electron/infrastructure/database/repositories/CourseRepository';
import { SettingsRepository } from '../electron/infrastructure/database/repositories/SettingsRepository';
import { SearchService } from '../electron/application/search/SearchService';
import { TaskRepository } from '../electron/infrastructure/database/repositories/TaskRepository';

describe('repository guards', () => {
  it('refuses to delete the last page of a notebook', () => {
    const db = createTestDb();
    const nbs = new NotebookRepository(db);
    const nb = nbs.create({ title: 'N' });
    const [page] = nbs.listPages(nb.id);
    expect(() => nbs.deletePage(page.id)).toThrow(/at least one page/);
    const extra = nbs.addPage(nb.id, 'two');
    nbs.deletePage(extra.id);
    expect(nbs.listPages(nb.id)).toHaveLength(1);
  });

  it('rejects blank course names and invalid tasks at the repository', () => {
    const db = createTestDb();
    expect(() => new CourseRepository(db).create({ name: '  ' })).toThrow();
    expect(() => new TaskRepository(db).create({ title: '' })).toThrow();
  });

  it('settings ignore bogus keys and clamp window size', () => {
    const settings = new SettingsRepository(createTestDb());
    const out = settings.update({ window_width: -5, evil: 'x' } as never);
    expect(out.window_width).toBe(900);
    expect(Object.keys(out)).not.toContain('evil');
  });

  it('search treats % and _ literally and tolerates bad input', () => {
    const db = createTestDb();
    const courses = new CourseRepository(db);
    courses.create({ name: 'Plain Course' });
    courses.create({ name: '100% Fun' });
    const search = new SearchService(db);
    expect(search.query('%').map(r => r.title)).toEqual(['100% Fun']);
    expect(search.query(null as never)).toEqual([]);
    expect(() => search.query('a'.repeat(200000))).not.toThrow();
  });
});
