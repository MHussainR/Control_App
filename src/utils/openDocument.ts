import type { NavigateFunction } from 'react-router-dom';

export async function openDocument(documentId: string, navigate: NavigateFunction): Promise<void> {
  const doc = await window.api.documents.get(documentId);
  if (!doc) throw new Error('Document not found');

  if (doc.is_missing) {
    await window.api.documents.locate(documentId);
    return openDocument(documentId, navigate);
  }

  const result = await window.api.documents.open(documentId);
  if (result.mode === 'internal') {
    navigate(`/reader/${result.documentId}`);
  }
}
