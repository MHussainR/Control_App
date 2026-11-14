import fs from 'fs';
import path from 'path';
import { SUPPORTED_EXTENSIONS, MIME_TYPES } from '../../../shared/types.js';
import { isBlockedCourseRoot } from '../security/validate.js';

/** Safety valves so a pathological tree (huge mounts, symlink mazes) cannot hang the app. */
export const MAX_SCANNED_DIRS = 50_000;
export const MAX_SCANNED_FILES = 200_000;

export interface ScannedFile {
  path: string;
  filename: string;
  extension: string | null;
  file_size: number;
  modified_at: string | null;
  mime_type: string | null;
}

export class FileScanner {
  private visited = new Set<string>();
  private dirCount = 0;

  async scanDirectory(
    rootDir: string,
    onProgress?: (current: number, total: number, file: string) => void,
    shouldCancel?: () => boolean,
  ): Promise<ScannedFile[]> {
    this.visited.clear();
    this.dirCount = 0;
    const files: ScannedFile[] = [];
    const allPaths: string[] = [];

    onProgress?.(0, 0, 'Scanning directory…');
    this.collectPaths(rootDir, allPaths);
    onProgress?.(0, allPaths.length, allPaths.length > 0 ? 'Indexing files…' : 'No files found');

    let current = 0;
    for (const filePath of allPaths) {
      if (shouldCancel?.()) break;

      current++;
      const filename = path.basename(filePath);
      onProgress?.(current, allPaths.length, filename);

      try {
        const stat = fs.statSync(filePath);
        if (!stat.isFile()) continue;

        const ext = path.extname(filePath).toLowerCase();
        if (!SUPPORTED_EXTENSIONS.has(ext)) continue;

        files.push({
          path: filePath,
          filename,
          extension: ext || null,
          file_size: stat.size,
          modified_at: stat.mtime.toISOString(),
          mime_type: MIME_TYPES[ext] ?? null,
        });
      } catch {
        // Skip inaccessible files
      }
    }

    return files;
  }

  private collectPaths(dir: string, paths: string[], depth = 0): void {
    if (depth > 50) return; // Prevent runaway recursion
    if (paths.length >= MAX_SCANNED_FILES || this.dirCount >= MAX_SCANNED_DIRS) return;
    if (isBlockedCourseRoot(dir)) return;

    let realPath: string;
    try {
      realPath = fs.realpathSync(dir);
    } catch {
      return;
    }

    if (this.visited.has(realPath)) return;
    this.visited.add(realPath);
    this.dirCount++;

    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);

      if (entry.isSymbolicLink()) {
        try {
          const linkTarget = fs.realpathSync(fullPath);
          const stat = fs.statSync(linkTarget);
          if (stat.isDirectory()) {
            if (!isBlockedCourseRoot(linkTarget)) this.collectPaths(linkTarget, paths, depth + 1);
          } else if (stat.isFile()) {
            paths.push(linkTarget);
          }
        } catch {
          // Skip broken symlinks
        }
        continue;
      }

      if (entry.isDirectory()) {
        this.collectPaths(fullPath, paths, depth + 1);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (SUPPORTED_EXTENSIONS.has(ext)) {
          paths.push(fullPath);
        }
      }
    }
  }

  isSupported(filePath: string): boolean {
    const ext = path.extname(filePath).toLowerCase();
    return SUPPORTED_EXTENSIONS.has(ext);
  }
}
