import type { NavigateFunction } from 'react-router-dom';

export async function openDocument(documentId: string, navigate: NavigateFunction, page?: number): Promise<void> {
  const doc = await window.api.documents.get(documentId);
  if (!doc) throw new Error('Document not found');

  if (doc.is_missing) {
    await window.api.documents.locate(documentId);
    return openDocument(documentId, navigate, page);
  }

  const result = await window.api.documents.open(documentId);
  if (result.mode === 'internal') {
    if (page && page > 0) {
      const state = await window.api.pdf.getReadingState(documentId);
      await window.api.pdf.saveReadingState({
        document_id: documentId,
        last_page: page,
        zoom_level: state?.zoom_level ?? 1,
        scroll_x: 0,
        scroll_y: 0,
      });
    }
    navigate(`/reader/${result.documentId}`);
  }
}
