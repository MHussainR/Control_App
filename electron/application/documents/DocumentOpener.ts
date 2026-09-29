import { shell } from 'electron';
import fs from 'fs';
import type { DocumentRepository } from '../../infrastructure/database/repositories/DocumentRepository.js';
import { logger } from '../../infrastructure/logging/logger.js';

/**
 * Opens documents with the system default application.
 * Phase 2 will replace PDF handling with an internal DocumentViewer.
 */
export class DocumentOpener {
  constructor(private documents: DocumentRepository) {}

  async open(documentId: string): Promise<void> {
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

    const result = await shell.openPath(doc.path);
    if (result) {
      logger.error('Failed to open document', { path: doc.path, error: result });
      throw new Error(`Unable to open file: ${result}`);
    }

    this.documents.recordOpened(documentId);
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
