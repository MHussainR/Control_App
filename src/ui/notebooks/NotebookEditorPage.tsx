import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { Notebook, NotebookPage, PageStroke } from '@shared/types';
import { MarkdownPreview } from '../notes/MarkdownPreview';
import { HandwritingPad } from './HandwritingPad';

export function NotebookEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [notebook, setNotebook] = useState<Notebook | null>(null);
  const [pages, setPages] = useState<NotebookPage[]>([]);
  const [activePage, setActivePage] = useState<NotebookPage | null>(null);
  const [strokes, setStrokes] = useState<PageStroke[]>([]);
  const [mode, setMode] = useState<'edit' | 'preview' | 'split'>('split');
  const [toast, setToast] = useState('');
  const saveTimer = useRef<ReturnType<typeof setTimeout>>();

  const load = async (pageId?: string) => {
    if (!id) return;
    const [nb, pg] = await Promise.all([window.api.notebooks.get(id), window.api.notebooks.listPages(id)]);
    setNotebook(nb);
    setPages(pg);
    const page = pg.find(p => p.id === pageId) ?? pg[0] ?? null;
    setActivePage(page);
    if (page) setStrokes(await window.api.notebooks.listStrokes(page.id));
  };

  useEffect(() => { void load(); }, [id]);

  const selectPage = async (page: NotebookPage) => {
    setActivePage(page);
    setStrokes(await window.api.notebooks.listStrokes(page.id));
  };

  const schedulePage = (input: { title?: string; content?: string; page_size?: string; background?: string }) => {
    if (!activePage) return;
    const next = { ...activePage, ...input };
    setActivePage(next);
    setPages(prev => prev.map(p => p.id === next.id ? next : p));
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      void window.api.notebooks.updatePage(next.id, input);
    }, 400);
  };

  const movePage = async (index: number, dir: -1 | 1) => {
    if (!id) return;
    const next = index + dir;
    if (next < 0 || next >= pages.length) return;
    const ids = pages.map(p => p.id);
    [ids[index], ids[next]] = [ids[next], ids[index]];
    await window.api.notebooks.reorderPages(id, ids);
    await load(activePage?.id);
  };

  if (!notebook) return <div className="page"><p>Loading…</p></div>;

  return (
    <div className="page notebook-editor">
      <div className="page-header">
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flex: 1 }}>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/notebooks')}>← Notebooks</button>
          <input className="form-input" style={{ maxWidth: 280 }} value={notebook.title}
            onChange={async e => {
              const updated = await window.api.notebooks.updateTitle(notebook.id, e.target.value);
              setNotebook(updated);
            }} />
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {(['edit', 'split', 'preview'] as const).map(m => (
            <button key={m} className={`btn btn-sm ${mode === m ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setMode(m)}>{m}</button>
          ))}
          <button className="btn btn-secondary btn-sm" onClick={async () => {
            const page = await window.api.notebooks.addPage(notebook.id, `Page ${(pages.length + 1)}`);
            await load(page.id);
          }}>+ Page</button>
          <button className="btn btn-secondary btn-sm" onClick={async () => {
            try {
              const path = await window.api.notebooks.exportMarkdown(notebook.id);
              setToast(`Exported: ${path}`);
            } catch (e) {
              if (e instanceof Error && e.message !== 'Cancelled') setToast(e.message);
            }
          }}>Export</button>
        </div>
      </div>

      {toast && <div className="toast" onClick={() => setToast('')}>{toast}</div>}

      <div className="notebook-layout">
        <aside className="notebook-pages">
          {pages.map((p, i) => (
            <div key={p.id} className={`page-tab-row ${p.id === activePage?.id ? 'active' : ''}`}>
              <button className={`page-tab ${p.id === activePage?.id ? 'active' : ''}`} onClick={() => void selectPage(p)}>
                {p.title}
              </button>
              <button className="btn btn-sm btn-secondary" disabled={i === 0} onClick={() => void movePage(i, -1)}>↑</button>
              <button className="btn btn-sm btn-secondary" disabled={i === pages.length - 1} onClick={() => void movePage(i, 1)}>↓</button>
            </div>
          ))}
        </aside>
        {activePage && (
          <div className="notebook-main">
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input className="form-input" value={activePage.title}
                onChange={e => schedulePage({ title: e.target.value })} />
              <select className="form-select" value={activePage.page_size} onChange={e => schedulePage({ page_size: e.target.value })}>
                <option value="a4">A4</option>
                <option value="letter">Letter</option>
                <option value="landscape">Landscape</option>
              </select>
              <select className="form-select" value={activePage.background} onChange={e => schedulePage({ background: e.target.value })}>
                <option value="blank">Blank</option>
                <option value="ruled">Ruled</option>
                <option value="grid">Grid</option>
              </select>
              <button className="btn btn-danger btn-sm" disabled={pages.length < 2} onClick={async () => {
                if (!confirm('Delete this page?')) return;
                await window.api.notebooks.deletePage(activePage.id);
                await load();
              }}>Delete page</button>
            </div>
            <div className={`note-body ${mode}`}>
              {(mode === 'edit' || mode === 'split') && (
                <textarea className="note-textarea" value={activePage.content}
                  onChange={e => schedulePage({ content: e.target.value })}
                  placeholder="Typed notes and $equations$ for this page…" />
              )}
              {(mode === 'preview' || mode === 'split') && <MarkdownPreview content={activePage.content} />}
            </div>
            <h3 className="section-title" style={{ marginTop: 16 }}>Handwriting</h3>
            <HandwritingPad
              key={`${activePage.id}-${activePage.page_size}-${activePage.background}`}
              pageId={activePage.id}
              initialStrokes={strokes}
              pageSize={activePage.page_size}
              background={activePage.background}
            />
          </div>
        )}
      </div>
    </div>
  );
}
