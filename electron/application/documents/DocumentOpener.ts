import { shell } from 'electron';
import fs from 'fs';
import path from 'path';
import type { DocumentRepository } from '../../infrastructure/database/repositories/DocumentRepository.js';
import type { OpenDocumentResult } from '../../../shared/types.js';
import { logger } from '../../infrastructure/logging/logger.js';

/**
 * Opens documents. PDFs open in the internal DocumentViewer; others use the system default app.
 */
export class DocumentOpener {
  constructor(private documents: DocumentRepository) {}

  async open(documentId: string): Promise<OpenDocumentResult> {
    const doc = this.documents.getById(documentId);
    if (!doc) {
      throw new Error('Document not found');
    }

    if (doc.is_missing) {
      throw new Error(`File unavailable: ${doc.path}`);
    }

    if (!fs.existsSync(doc.path)) {
      this.documents.markMissingById(documentId);
      throw new Error(`File unavailable: ${doc.path}`);
    }

    const ext = (doc.extension ?? path.extname(doc.path)).toLowerCase();
    if (ext === '.pdf') {
      this.documents.recordOpened(documentId);
      return { mode: 'internal', documentId };
    }

    const result = await shell.openPath(doc.path);
    if (result) {
      logger.error('Failed to open document', { path: doc.path, error: result });
      throw new Error(`Unable to open file: ${result}`);
    }

    this.documents.recordOpened(documentId);
    return { mode: 'external', documentId };
  }

  async openExternal(documentId: string): Promise<void> {
    const doc = this.documents.getById(documentId);
    if (!doc || doc.is_missing || !fs.existsSync(doc.path)) {
      throw new Error('File unavailable');
    }
    const result = await shell.openPath(doc.path);
    if (result) throw new Error(`Unable to open file: ${result}`);
  }

  async openDirectory(dirPath: string): Promise<void> {
    if (!fs.existsSync(dirPath)) {
      throw new Error(`Unable to access directory: ${dirPath}`);
    }
    const result = await shell.openPath(dirPath);
    if (result) {
      throw new Error(`Unable to open directory: ${result}`);
    }
  }
}
