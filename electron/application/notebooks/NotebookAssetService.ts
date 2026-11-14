import fs from 'fs';
import path from 'path';

export class NotebookAssetService {
  constructor(private assetsRoot: string) {}

  notebookDir(notebookId: string): string {
    return path.join(this.assetsRoot, notebookId);
  }

  ensureNotebookDir(notebookId: string): string {
    const dir = this.notebookDir(notebookId);
    fs.mkdirSync(dir, { recursive: true });
    return dir;
  }

  savePageImage(notebookId: string, pageNum: number, data: Uint8Array, ext = 'webp'): string {
    const dir = this.ensureNotebookDir(notebookId);
    const filename = `page-${String(pageNum).padStart(3, '0')}.${ext}`;
    const filePath = path.join(dir, filename);
    fs.writeFileSync(filePath, data);
    return filename;
  }

  assetUrl(notebookId: string, filename: string): string {
    return `mastersos://asset/${encodeURIComponent(notebookId)}/${encodeURIComponent(filename)}`;
  }

  resolveAssetPath(notebookId: string, filename: string): string | null {
    const filePath = path.join(this.notebookDir(notebookId), path.basename(filename));
    if (!fs.existsSync(filePath)) return null;
    return filePath;
  }

  deleteNotebookAssets(notebookId: string): void {
    const dir = this.notebookDir(notebookId);
    if (fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
}
