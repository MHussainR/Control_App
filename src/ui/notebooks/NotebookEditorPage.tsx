import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import type { CourseWithStats, Notebook, NotebookPage, PageStroke } from '@shared/types';
import { InkCanvas } from './InkCanvas';
import { NotebookMetadataPanel } from './NotebookMetadataPanel';
import { NotebookPageSidebar } from './NotebookPageSidebar';
import { defaultCanvasHeight } from './notebookConstants';
import { openDocument } from '../../utils/openDocument';

export function NotebookEditorPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [notebook, setNotebook] = useState<Notebook | null>(null);
  const [pages, setPages] = useState<NotebookPage[]>([]);
  const [activePage, setActivePage] = useState<NotebookPage | null>(null);
  const [strokes, setStrokes] = useState<PageStroke[]>([]);
  const [courses, setCourses] = useState<CourseWithStats[]>([]);
  const [showTypedNotes, setShowTypedNotes] = useState(false);
  const [showMeta, setShowMeta] = useState(true);
  const [showPages, setShowPagesState] = useState(() => {
    try { return localStorage.getItem('controldesk.notebook.showPages') !== '0'; } catch { return true; }
  });
  const setShowPages = (show: boolean) => {
    setShowPagesState(show);
    try { localStorage.setItem('controldesk.notebook.showPages', show ? '1' : '0'); } catch { /* not remembered */ }
  };
  const [toast, setToast] = useState('');
  const [loaded, setLoaded] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout>>();
  const scrollSaveTimer = useRef<ReturnType<typeof setTimeout>>();

  const load = useCallback(async (pageId?: string) => {
    if (!id) return;
    let [nb, pg, c] = await Promise.all([
      window.api.notebooks.get(id),
      window.api.notebooks.listPages(id),
      window.api.courses.list(),
    ]);
    // A notebook with no pages (older data) is repaired by adding a blank first page.
    if (nb && pg.length === 0) {
      await window.api.notebooks.addPage(nb.id, 'Page 1');
      pg = await window.api.notebooks.listPages(id);
    }
    setLoaded(true);
    setNotebook(nb);
    setPages(pg);
    setCourses(c);
    const preferred = pageId ?? searchParams.get('page') ?? undefined;
    const page = pg.find(p => p.id === preferred) ?? pg[0] ?? null;
    setActivePage(page);
    setStrokes([]);
    if (page) setStrokes(await window.api.notebooks.listStrokes(page.id));
  }, [id, searchParams]);

  useEffect(() => { void load(); }, [load]);

  const selectPage = async (page: NotebookPage) => {
    if (page.id === activePage?.id) return;
    if (activePage) {
      await window.api.notebooks.updatePage(activePage.id, { scroll_offset_y: activePage.scroll_offset_y });
    }
    setStrokes([]);
    setActivePage(page);
    setStrokes(await window.api.notebooks.listStrokes(page.id));
  };

  const schedulePage = (input: {
    title?: string;
    content?: string;
    page_size?: string;
    background?: string;
    canvas_height?: number;
    scroll_offset_y?: number;
    grid_cols?: number;
    grid_rows?: number;
    bg_size?: number;
  }) => {
    if (!activePage) return;
    const next = { ...activePage, ...input };
    if (input.page_size && input.page_size !== activePage.page_size) {
      next.canvas_height = defaultCanvasHeight(input.page_size);
    }
    setActivePage(next);
    setPages(prev => prev.map(p => p.id === next.id ? next : p));
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      void window.api.notebooks.updatePage(next.id, input).then(updated => {
        setActivePage(updated);
        setPages(prev => prev.map(p => p.id === updated.id ? updated : p));
      });
    }, 400);
  };

  const scheduleNotebook = (input: { title?: string; course_id?: string | null }) => {
    if (!notebook) return;
    const next = { ...notebook, ...input, course_id: input.course_id ?? notebook.course_id };
    setNotebook(next);
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      void window.api.notebooks.update(notebook.id, input).then(setNotebook);
    }, 400);
  };

  const handleCanvasHeight = (height: number) => {
    schedulePage({ canvas_height: height });
  };

  const handleGridChange = (cols: number, rows: number) => {
    schedulePage({ grid_cols: cols, grid_rows: rows });
  };

  const handleScrollOffset = (offset: number) => {
    if (!activePage) return;
    clearTimeout(scrollSaveTimer.current);
    scrollSaveTimer.current = setTimeout(() => {
      void window.api.notebooks.updatePage(activePage.id, { scroll_offset_y: offset });
    }, 600);
  };

  const reorderPages = async (ids: string[]) => {
    if (!notebook) return;
    setPages(prev => ids.map(pid => prev.find(p => p.id === pid)!).filter(Boolean));
    await window.api.notebooks.reorderPages(notebook.id, ids);
    setPages(await window.api.notebooks.listPages(notebook.id));
  };

  const addPageAfterCurrent = async () => {
    if (!notebook || !activePage) return;
    const page = await window.api.notebooks.addPage(notebook.id, `Page ${pages.length + 1}`);
    const ids = pages.map(p => p.id);
    ids.splice(ids.indexOf(activePage.id) + 1, 0, page.id);
    await window.api.notebooks.reorderPages(notebook.id, ids);
    await load(page.id);
  };

  const duplicatePage = async (src: NotebookPage) => {
    if (!notebook) return;
    const copy = await window.api.notebooks.addPage(notebook.id, `${src.title} (copy)`);
    await window.api.notebooks.updatePage(copy.id, {
      content: src.content,
      page_size: src.page_size,
      background: src.background,
      canvas_height: src.canvas_height,
      grid_cols: src.grid_cols,
      grid_rows: src.grid_rows,
      bg_size: src.bg_size,
    });
    const srcStrokes = await window.api.notebooks.listStrokes(src.id);
    await window.api.notebooks.saveStrokes(copy.id, srcStrokes.map(s => ({ ...s, id: crypto.randomUUID(), page_id: copy.id })));
    const ids = pages.map(p => p.id);
    ids.splice(ids.indexOf(src.id) + 1, 0, copy.id);
    await window.api.notebooks.reorderPages(notebook.id, ids);
    await load(copy.id);
  };

  const deletePage = async (page: NotebookPage) => {
    if (!confirm(`Delete "${page.title}"? This cannot be undone.`)) return;
    try {
      await window.api.notebooks.deletePage(page.id);
      await load(page.id === activePage?.id ? undefined : activePage?.id);
    } catch (e) {
      setToast(e instanceof Error ? e.message : 'Could not delete the page');
    }
  };

  const renamePage = async (page: NotebookPage, title: string) => {
    const updated = await window.api.notebooks.updatePage(page.id, { title });
    setPages(prev => prev.map(p => p.id === updated.id ? updated : p));
    if (activePage?.id === updated.id) setActivePage(updated);
  };

  if (loaded && !notebook) return <div className="page"><p>This notebook no longer exists.</p></div>;
  if (!notebook || !activePage) return <div className="page"><p>Loading…</p></div>;

  const isGridPage = (activePage.grid_cols ?? 0) > 0;

  return (
    <div className="nb-editor">
      <header className="nb-editor-header">
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate('/notebooks')}>← Notebooks</button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => setShowPages(!showPages)}
          title="Show or hide the page list"
        >
          {showPages ? '« Pages' : '» Pages'}
        </button>
        <span className="nb-editor-title">{notebook.title}</span>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowMeta(s => !s)}>
          {showMeta ? 'Hide panel' : 'Metadata'}
        </button>
      </header>

      {toast && <div className="toast" onClick={() => setToast('')}>{toast}</div>}

      <div className="nb-editor-body">
        {showPages && <NotebookPageSidebar
          pages={pages}
          activeId={activePage.id}
          onSelect={p => void selectPage(p)}
          onAddAfterCurrent={() => void addPageAfterCurrent()}
          onDuplicate={p => void duplicatePage(p)}
          onDelete={p => void deletePage(p)}
          onRename={(p, t) => void renamePage(p, t)}
          onReorder={ids => void reorderPages(ids)}
        />}
        <div className="nb-canvas-area">
          <InkCanvas
            key={activePage.id}
            pageId={activePage.id}
            initialStrokes={strokes}
            pageSize={activePage.page_size}
            background={activePage.background}
            bgSize={activePage.bg_size}
            canvasHeight={activePage.canvas_height}
            scrollOffsetY={activePage.scroll_offset_y}
            variant={isGridPage ? 'grid' : 'scroll'}
            gridCols={activePage.grid_cols}
            gridRows={activePage.grid_rows}
            onGridChange={handleGridChange}
            onCanvasHeightChange={handleCanvasHeight}
            onScrollOffsetChange={handleScrollOffset}
          />
        </div>
        {showMeta && (
          <NotebookMetadataPanel
            notebook={notebook}
            page={activePage}
            courses={courses}
            showTypedNotes={showTypedNotes}
            onToggleTypedNotes={() => setShowTypedNotes(s => !s)}
            onUpdateNotebook={scheduleNotebook}
            onUpdatePage={schedulePage}
            onOpenSourcePdf={(activePage.source_document_id ?? notebook.source_document_id) ? () => {
              void openDocument((activePage.source_document_id ?? notebook.source_document_id)!, navigate);
            } : undefined}
            onExport={async () => {
              try {
                const path = await window.api.notebooks.exportMarkdown(notebook.id);
                setToast(`Exported: ${path}`);
              } catch (e) {
                if (e instanceof Error && e.message !== 'Cancelled') setToast(e.message);
              }
            }}
          />
        )}
      </div>
    </div>
  );
}
