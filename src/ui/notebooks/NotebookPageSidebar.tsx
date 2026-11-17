import { useRef, useState } from 'react';
import type { NotebookPage } from '@shared/types';

interface NotebookPageSidebarProps {
  pages: NotebookPage[];
  activeId: string;
  onSelect: (page: NotebookPage) => void;
  onAddAfterCurrent: () => void;
  onDuplicate: (page: NotebookPage) => void;
  onDelete: (page: NotebookPage) => void;
  onRename: (page: NotebookPage, title: string) => void;
  onReorder: (pageIds: string[]) => void;
}

/** OneNote-style page list: click to open, drag to reorder, double-click to rename. */
export function NotebookPageSidebar({
  pages, activeId, onSelect, onAddAfterCurrent, onDuplicate, onDelete, onRename, onReorder,
}: NotebookPageSidebarProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [dropIndex, setDropIndex] = useState<number | null>(null);
  const dragId = useRef<string | null>(null);

  const commitRename = (page: NotebookPage) => {
    const title = draft.trim();
    setEditingId(null);
    if (title && title !== page.title) onRename(page, title);
  };

  const handleDrop = (index: number) => {
    const id = dragId.current;
    dragId.current = null;
    setDropIndex(null);
    if (!id) return;
    const from = pages.findIndex(p => p.id === id);
    if (from < 0) return;
    const ids = pages.map(p => p.id);
    ids.splice(from, 1);
    ids.splice(index > from ? index - 1 : index, 0, id);
    if (ids.some((v, i) => v !== pages[i].id)) onReorder(ids);
  };

  return (
    <aside className="nb-pages">
      <div className="nb-pages-header">
        <span>Pages ({pages.length})</span>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onAddAfterCurrent} title="Add a page after the current one">+ Page</button>
      </div>
      <div className="nb-pages-list" onDragOver={e => e.preventDefault()} onDrop={() => handleDrop(pages.length)}>
        {pages.map((p, i) => (
          <div
            key={p.id}
            className={`nb-pages-item ${p.id === activeId ? 'active' : ''} ${dropIndex === i ? 'drop-before' : ''}`}
            draggable={editingId !== p.id}
            onDragStart={() => { dragId.current = p.id; }}
            onDragOver={e => { e.preventDefault(); e.stopPropagation(); setDropIndex(i); }}
            onDragEnd={() => { dragId.current = null; setDropIndex(null); }}
            onDrop={e => { e.stopPropagation(); handleDrop(i); }}
            onClick={() => onSelect(p)}
          >
            <span className="nb-pages-num">{i + 1}</span>
            {editingId === p.id ? (
              <input
                className="form-input"
                autoFocus
                value={draft}
                onChange={e => setDraft(e.target.value)}
                onClick={e => e.stopPropagation()}
                onBlur={() => commitRename(p)}
                onKeyDown={e => {
                  if (e.key === 'Enter') commitRename(p);
                  if (e.key === 'Escape') setEditingId(null);
                }}
              />
            ) : (
              <span
                className="nb-pages-title"
                title="Double-click to rename"
                onDoubleClick={() => { setEditingId(p.id); setDraft(p.title); }}
              >
                {p.title}
              </span>
            )}
            <span className="nb-pages-actions">
              <button type="button" title="Duplicate page" onClick={e => { e.stopPropagation(); onDuplicate(p); }}>⧉</button>
              <button type="button" title="Delete page" disabled={pages.length < 2} onClick={e => { e.stopPropagation(); onDelete(p); }}>✕</button>
            </span>
          </div>
        ))}
        {dropIndex === pages.length && <div className="nb-pages-drop-end" />}
      </div>
    </aside>
  );
}
