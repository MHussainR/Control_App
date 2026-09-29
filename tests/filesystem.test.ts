import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { FileScanner } from '../electron/infrastructure/filesystem/FileScanner';
import { SUPPORTED_EXTENSIONS } from '../shared/types';

describe('FileScanner', () => {
  let tmpDir: string;
  const scanner = new FileScanner();

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'masters-os-test-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('detects PDF files', async () => {
    fs.writeFileSync(path.join(tmpDir, 'Lecture_01.pdf'), 'fake pdf');
    const files = await scanner.scanDirectory(tmpDir);
    expect(files).toHaveLength(1);
    expect(files[0].filename).toBe('Lecture_01.pdf');
    expect(files[0].extension).toBe('.pdf');
  });

  it('detects Python files', async () => {
    fs.writeFileSync(path.join(tmpDir, 'simulation.py'), 'print("hello")');
    const files = await scanner.scanDirectory(tmpDir);
    expect(files).toHaveLength(1);
    expect(files[0].extension).toBe('.py');
  });

  it('ignores unsupported files', async () => {
    fs.writeFileSync(path.join(tmpDir, 'data.bin'), 'binary');
    fs.writeFileSync(path.join(tmpDir, 'notes.md'), '# Notes');
    const files = await scanner.scanDirectory(tmpDir);
    expect(files).toHaveLength(1);
    expect(files[0].filename).toBe('notes.md');
  });

  it('scans recursively', async () => {
    const sub = path.join(tmpDir, 'lectures');
    fs.mkdirSync(sub);
    fs.writeFileSync(path.join(sub, 'Lecture_02.pdf'), 'pdf');
    fs.writeFileSync(path.join(tmpDir, 'Lecture_01.pdf'), 'pdf');
    const files = await scanner.scanDirectory(tmpDir);
    expect(files).toHaveLength(2);
  });

  it('isSupported checks extensions', () => {
    expect(scanner.isSupported('/path/file.pdf')).toBe(true);
    expect(scanner.isSupported('/path/file.exe')).toBe(false);
  });

  it('supports all Phase 1 extensions', () => {
    for (const ext of SUPPORTED_EXTENSIONS) {
      expect(scanner.isSupported(`/test/file${ext}`)).toBe(true);
    }
  });
});
