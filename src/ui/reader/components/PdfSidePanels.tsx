import type { Bookmark } from '@shared/types';

interface PdfNotesPanelProps {
  currentPage: number;
  pageNote: string;
  notesWidth: number;
  onPageNoteChange: (content: string) => void;
  onResize: (width: number) => void;
}

export function PdfNotesPanel({ currentPage, pageNote, notesWidth, onPageNoteChange, onResize }: PdfNotesPanelProps) {
  return (
    <>
      <div className="pdf-split-resize" onMouseDown={e => {
        const startX = e.clientX, startW = notesWidth;
        const onMove = (ev: MouseEvent) => onResize(Math.max(200, Math.min(600, startW - (ev.clientX - startX))));
        const onUp = () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
        window.addEventListener('mousemove', onMove); window.addEventListener('mouseup', onUp);
      }} />
      <div className="pdf-split-note" style={{ width: notesWidth }}>
        <div style={{ padding: '8px 12px', fontSize: 12, fontWeight: 600, borderBottom: '1px solid var(--border)' }}>Page {currentPage} Note</div>
        <textarea value={pageNote} onChange={e => onPageNoteChange(e.target.value)} placeholder="Add a note for this page…" />
      </div>
    </>
  );
}

interface PdfBookmarksPanelProps {
  bookmarks: Bookmark[];
  onGoToPage: (page: number) => void;
  onDelete: (id: string) => void;
}

export function PdfBookmarksPanel({ bookmarks, onGoToPage, onDelete }: PdfBookmarksPanelProps) {
  return (
    <div className="pdf-sidebar right">
      <div style={{ padding: 12, fontWeight: 600, fontSize: 13 }}>Bookmarks</div>
      {bookmarks.length === 0 && <p style={{ padding: 12, fontSize: 12, color: 'var(--text-muted)' }}>No bookmarks yet.</p>}
      {bookmarks.map(bm => (
        <div key={bm.id} className="list-item" onClick={() => onGoToPage(bm.page)}>
          <div><div>{bm.title}</div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Page {bm.page}{bm.note ? ` — ${bm.note}` : ''}</div></div>
          <button className="btn btn-danger btn-sm" onClick={e => { e.stopPropagation(); onDelete(bm.id); }}>×</button>
        </div>
      ))}
    </div>
  );
}
