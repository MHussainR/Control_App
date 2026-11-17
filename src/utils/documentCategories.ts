import type { Document } from '@shared/types';

export type DocumentCategory = 'notes' | 'books' | 'pdfs' | 'rnote' | 'other';

export const CATEGORY_ORDER: DocumentCategory[] = ['notes', 'books', 'pdfs', 'rnote', 'other'];

export const CATEGORY_LABELS: Record<DocumentCategory, string> = {
  notes: 'Notes',
  books: 'Books',
  pdfs: 'PDFs',
  rnote: 'Rnote files',
  other: 'Other files',
};

const NOTE_EXTENSIONS = new Set(['.md', '.txt', '.tex', '.doc', '.docx']);
const BOOK_FOLDER = /(^|[\s_-])(e?books?|textbooks?)([\s_-]|$)/i;
const NOTE_FOLDER = /(^|[\s_-])(notes?|lectures?)([\s_-]|$)/i;

/**
 * Sorts a document into a display category.
 * `.rnote` files get their own group; PDFs are "Books" when they live in a
 * book/textbook folder (or say so in the filename), "Notes" when they live in
 * a notes/lecture folder, and plain "PDFs" otherwise.
 */
export function categorizeDocument(doc: Pick<Document, 'path' | 'filename' | 'extension'>, rootDir: string | null): DocumentCategory {
  const ext = (doc.extension ?? '').toLowerCase();
  if (ext === '.rnote') return 'rnote';
  if (NOTE_EXTENSIONS.has(ext)) return 'notes';
  if (ext === '.pdf') {
    const rel = rootDir && doc.path.startsWith(rootDir) ? doc.path.slice(rootDir.length) : doc.path;
    const folders = rel.split('/').slice(0, -1).filter(Boolean);
    if (folders.some(f => BOOK_FOLDER.test(f)) || BOOK_FOLDER.test(doc.filename.replace(/\.pdf$/i, ''))) return 'books';
    if (folders.some(f => NOTE_FOLDER.test(f))) return 'notes';
    return 'pdfs';
  }
  return 'other';
}

export function groupDocuments<T extends Pick<Document, 'path' | 'filename' | 'extension'>>(
  docs: T[],
  rootDir: string | null,
): Record<DocumentCategory, T[]> {
  const groups: Record<DocumentCategory, T[]> = { notes: [], books: [], pdfs: [], rnote: [], other: [] };
  for (const d of docs) groups[categorizeDocument(d, rootDir)].push(d);
  for (const key of CATEGORY_ORDER) groups[key].sort((a, b) => a.filename.localeCompare(b.filename, undefined, { numeric: true }));
  return groups;
}
