import fs from 'fs';
import path from 'path';
import {
  MAX_ASSET_BYTES,
  assertSafeId,
  isPathInside,
  isSafeAssetFilename,
  normalizeAssetExt,
} from '../../infrastructure/security/validate.js';

export class NotebookAssetService {
  constructor(private assetsRoot: string) {}

  /** Resolve a notebook's asset directory, guaranteed to be inside the assets root. */
  notebookDir(notebookId: string): string {
    assertSafeId(notebookId, 'notebook id');
    const dir = path.join(this.assetsRoot, notebookId);
    if (!isPathInside(this.assetsRoot, dir) || path.resolve(dir) === path.resolve(this.assetsRoot)) {
      throw new Error('Invalid notebook id');
    }
    return dir;
  }

  ensureNotebookDir(notebookId: string): string {
    const dir = this.notebookDir(notebookId);
    fs.mkdirSync(dir, { recursive: true });
    return dir;
  }

  savePageImage(notebookId: string, pageNum: number, data: Uint8Array, ext = 'webp'): string {
    if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > 100000) throw new Error('Invalid page number');
    if (!(data instanceof Uint8Array) || data.byteLength === 0 || data.byteLength > MAX_ASSET_BYTES) {
      throw new Error('Invalid image data');
    }
    const safeExt = normalizeAssetExt(ext);
    const dir = this.ensureNotebookDir(notebookId);
    const filename = `page-${String(pageNum).padStart(3, '0')}.${safeExt}`;
    const filePath = path.join(dir, filename);
    if (!isPathInside(dir, filePath)) throw new Error('Invalid file name');
    fs.writeFileSync(filePath, data);
    return filename;
  }

  assetUrl(notebookId: string, filename: string): string {
    return `mastersos://asset/${encodeURIComponent(notebookId)}/${encodeURIComponent(filename)}`;
  }

  resolveAssetPath(notebookId: string, filename: string): string | null {
    try {
      if (!isSafeAssetFilename(filename)) return null;
      const dir = this.notebookDir(notebookId);
      const filePath = path.join(dir, filename);
      if (!isPathInside(dir, filePath) || !fs.existsSync(filePath)) return null;
      return filePath;
    } catch {
      return null;
    }
  }

  deleteNotebookAssets(notebookId: string): void {
    const dir = this.notebookDir(notebookId);
    if (fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
}
