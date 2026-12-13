import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { pdfjsLib } from './pdfSetup';
import type { Annotation, Bookmark, Note, PdfDocumentInfo, PdfScrollMode, ReaderTool, StrokePoint } from '@shared/types';
import { wrapAnnotationData } from '@shared/types';
import { useAnnotationPersistence } from './hooks/useAnnotationPersistence';
import { useAnnotationDrawing } from './hooks/useAnnotationDrawing';
import { usePdfSearch } from './hooks/usePdfSearch';
import { useReaderKeyboard } from './hooks/useReaderKeyboard';
import { DocumentInfoPanel } from './components/DocumentInfoPanel';
import { PdfOutlinePanel } from './components/PdfOutlinePanel';
import { PdfPageView } from './components/PdfPageView';
import { PdfReaderHeader } from './components/PdfReaderHeader';
import { PdfReaderToolbar } from './components/PdfReaderToolbar';
import { PdfSearchPanels } from './components/PdfSearchPanels';
import { PdfBookmarksPanel, PdfNotesPanel } from './components/PdfSidePanels';
import { PdfThumbnailSidebar } from './components/PdfThumbnailSidebar';
import { ReaderInputModal, type InputField } from './components/ReaderInputModal';
import { Toast } from '../components/Toast';
import { plural } from '../../utils/format';
import { Modal } from '../components/Modal';
import { StudyWorkspacePanel } from './components/StudyWorkspacePanel';
import { PdfImportModal } from '../components/PdfImportModal';
import { importDocumentPdfToCourseNotebook, type PdfImportProgress } from '../../utils/importPdfNotebook';
import './reader.css';

interface ReaderTab { documentId: string; filename: string; }
interface TabCache {
  currentPage: number; zoom: number; annotations: Annotation[]; bookmarks: Bookmark[]; tool: ReaderTool;
  penColor: string; penWidth: number; highlighterColor: string;
  undoStack: Annotation[][]; redoStack: Annotation[][]; scrollX: number; scrollY: number; scrollMode: PdfScrollMode;
}
type ModalState = { title: string; fields: InputField[]; onSubmit: (v: Record<string, string>) => void };

export function PdfReaderPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [tabs, setTabs] = useState<ReaderTab[]>([]);
  const [activeId, setActiveId] = useState<string | null>(id ?? null);
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [docInfo, setDocInfo] = useState<PdfDocumentInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState({ w: 0, h: 0 });
  const [pageJump, setPageJump] = useState('');
  const [zoom, setZoom] = useState(1);
  const [scrollMode, setScrollModeState] = useState<PdfScrollMode>(() => {
    try { return localStorage.getItem('controldesk.pdf.scrollMode') === 'continuous' ? 'continuous' : 'single'; } catch { return 'single'; }
  });
  const setScrollMode = useCallback((mode: PdfScrollMode) => {
    setScrollModeState(mode);
    try { localStorage.setItem('controldesk.pdf.scrollMode', mode); } catch { /* not remembered */ }
  }, []);
  const [tool, setTool] = useState<ReaderTool>('pen');
  const [penColor, setPenColor] = useState('#2563eb');
  const [penWidth, setPenWidth] = useState(2.5);
  const [highlighterColor, setHighlighterColor] = useState('#facc15');
  const [showThumbs, setShowThumbs] = useState(true);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [showWorkspace, setShowWorkspace] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [showOutline, setShowOutline] = useState(false);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [pageNote, setPageNote] = useState('');
  const [focusMode, setFocusMode] = useState(false);
  const [notesWidth, setNotesWidth] = useState(320);
  const [workspaceWidth, setWorkspaceWidth] = useState(300);
  const [spacePan, setSpacePan] = useState(false);
  const [modal, setModal] = useState<ModalState | null>(null);
  const [snippetModal, setSnippetModal] = useState<{ text: string; notes: Note[] } | null>(null);
  const [toast, setToast] = useState('');
  const [importProgress, setImportProgress] = useState<PdfImportProgress | null>(null);

  const {
    annotations, setAnnotations, annotationsRef, saveStatus, undoStack, redoStack,
    pushUndoState, scheduleSave, flushPending, restoreAnnotations, updateAnnotations, undo, redo,
  } = useAnnotationPersistence(activeId);

  const scrollRef = useRef<HTMLDivElement>(null);
  const tabCacheRef = useRef<Map<string, TabCache>>(new Map());
  const pendingScroll = useRef<{ x: number; y: number } | null>(null);
  const pageRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const panState = useRef({ active: false, x: 0, y: 0, sl: 0, st: 0 });
  const workspaceTimer = useRef<ReturnType<typeof setTimeout>>();
  const savePageNoteDebounced = useRef<ReturnType<typeof setTimeout>>();
  const restoreWorkspace = useRef(false);

  const effectiveTool = spacePan ? 'pan' : tool;
  const activeTab = tabs.find(t => t.documentId === activeId);
  const annotatedPages = new Set(annotations.map(a => a.page)).size;

  const goToPage = useCallback((page: number) => {
    setCurrentPage(page);
    if (scrollMode === 'continuous') pageRefs.current.get(page)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [scrollMode]);

  const {
    showSearch, setShowSearch, showSearchResults, searchQuery, setSearchQuery,
    searchResults, searchIndex, searchNoTextLayer, runSearch, goToResult,
  } = usePdfSearch(pdfDoc, goToPage);

  const promptTextAnnotation = useCallback((page: number, pt: StrokePoint) => {
    setModal({
      title: 'Add Text',
      fields: [{ name: 'content', label: 'Text', placeholder: 'Enter text…', required: true }],
      onSubmit: ({ content }) => {
        if (content && activeId) {
          updateAnnotations([...annotations, {
            id: crypto.randomUUID(), document_id: activeId, page, type: 'text',
            color: penColor, width: penWidth, opacity: 1,
            data: wrapAnnotationData({ x: pt.x, y: pt.y, content, fontSize: 14 }),
            created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
          }]);
        }
        setModal(null);
      },
    });
  }, [activeId, annotations, penColor, penWidth, updateAnnotations]);

  const {
    currentStroke, drawPage, selectedId,
    onPointerDown, onPointerMove, onPointerUp, deleteSelected,
  } = useAnnotationDrawing({
    activeId, annotations, setAnnotations, updateAnnotations, pushUndoState, scheduleSave, annotationsRef,
    tool, effectiveTool, penColor, penWidth, highlighterColor, onTextPrompt: promptTextAnnotation,
  });

  const saveTabCache = useCallback((docId: string) => {
    tabCacheRef.current.set(docId, {
      currentPage, zoom, annotations, bookmarks, tool, penColor, penWidth, highlighterColor,
      undoStack: undoStack.current.map(s => s.map(a => ({ ...a }))),
      redoStack: redoStack.current.map(s => s.map(a => ({ ...a }))),
      scrollX: scrollRef.current?.scrollLeft ?? 0, scrollY: scrollRef.current?.scrollTop ?? 0, scrollMode,
    });
  }, [currentPage, zoom, annotations, bookmarks, tool, penColor, penWidth, highlighterColor, scrollMode, undoStack, redoStack]);

  const restoreTabCache = useCallback((cache: TabCache) => {
    setCurrentPage(cache.currentPage); setZoom(cache.zoom); setBookmarks(cache.bookmarks);
    setTool(cache.tool); setPenColor(cache.penColor); setPenWidth(cache.penWidth);
    setHighlighterColor(cache.highlighterColor); setScrollModeState(cache.scrollMode);
    pendingScroll.current = { x: cache.scrollX, y: cache.scrollY };
  }, []);

  const scheduleWorkspaceSave = useCallback(() => {
    clearTimeout(workspaceTimer.current);
    workspaceTimer.current = setTimeout(() => {
      void window.api.pdf.saveWorkspace({ tabs, activeDocumentId: activeId, savedAt: new Date().toISOString() });
    }, 800);
  }, [tabs, activeId]);

  useEffect(() => { window.api.settings.get().then(s => { restoreWorkspace.current = s.restore_pdf_workspace; }); }, []);
  useEffect(() => {
    if (restoreWorkspace.current && tabs.length === 0) {
      void window.api.pdf.getWorkspace().then(ws => {
        if (!ws?.tabs.length) return;
        setTabs(ws.tabs);
        const target = id ?? ws.activeDocumentId ?? ws.tabs[0].documentId;
        if (target && !id) navigate(`/reader/${target}`);
      });
    }
  }, [id, navigate, tabs.length]);
  useEffect(() => { if (tabs.length > 0) scheduleWorkspaceSave(); return () => clearTimeout(workspaceTimer.current); }, [tabs, activeId, scheduleWorkspaceSave]);

  useEffect(() => {
    if (!id) return;
    setActiveId(id);
    window.api.documents.get(id).then(doc => {
      if (!doc) return;
      setTabs(prev => prev.some(t => t.documentId === id) ? prev : [...prev, { documentId: id, filename: doc.filename }]);
    });
  }, [id]);

  const switchTab = (documentId: string) => { if (activeId) saveTabCache(activeId); setActiveId(documentId); navigate(`/reader/${documentId}`); };
  const closeTab = (documentId: string) => {
    flushPending(); tabCacheRef.current.delete(documentId);
    const remaining = tabs.filter(t => t.documentId !== documentId);
    setTabs(remaining);
    if (activeId === documentId) remaining.length > 0 ? switchTab(remaining[0].documentId) : navigate('/');
  };

  useEffect(() => {
    if (!activeId) return;
    let cancelled = false;
    setLoading(true); setLoadError(null); setPdfDoc(null); setDocInfo(null);
    const cached = tabCacheRef.current.get(activeId);
    if (cached) { restoreTabCache(cached); restoreAnnotations(cached.annotations, cached.undoStack, cached.redoStack); }
    else restoreAnnotations([]); // never leave the previous document's marks (or undo history) around
    (async () => {
      try {
        const [url, state, info, anns, bms] = await Promise.all([
          window.api.pdf.getUrl(activeId), window.api.pdf.getReadingState(activeId),
          window.api.pdf.getDocumentInfo(activeId),
          cached ? Promise.resolve(cached.annotations) : window.api.pdf.listAnnotations(activeId),
          cached ? Promise.resolve(cached.bookmarks) : window.api.pdf.listBookmarks(activeId),
        ]);
        if (cancelled) return;
        const doc = await pdfjsLib.getDocument(url).promise;
        if (cancelled) return;
        setPdfDoc(doc); setDocInfo(info); setTotalPages(doc.numPages);
        if (!cached) {
          restoreAnnotations(anns, [], []); setBookmarks(bms);
          setCurrentPage(Math.min(state?.last_page ?? 1, doc.numPages)); setZoom(state?.zoom_level ?? 1);
          if (state?.scroll_x || state?.scroll_y) pendingScroll.current = { x: state.scroll_x, y: state.scroll_y };
        }
        setLoading(false);
      } catch (err) {
        if (!cancelled) { setLoadError(err instanceof Error ? err.message : 'Failed to load PDF'); setLoading(false); }
      }
    })();
    return () => { cancelled = true; };
  }, [activeId, restoreTabCache, restoreAnnotations]);

  useEffect(() => { if (!activeId) return; window.api.pdf.getPageNote(activeId, currentPage).then(n => setPageNote(n?.content ?? '')); }, [activeId, currentPage]);
  useEffect(() => {
    if (pendingScroll.current && scrollRef.current) {
      scrollRef.current.scrollLeft = pendingScroll.current.x; scrollRef.current.scrollTop = pendingScroll.current.y;
      pendingScroll.current = null;
    }
  }, [pdfDoc, currentPage, zoom, scrollMode]);

  useEffect(() => {
    if (!activeId || !totalPages) return;
    const t = setTimeout(() => void window.api.pdf.saveReadingState({
      document_id: activeId, last_page: currentPage, zoom_level: zoom,
      scroll_x: scrollRef.current?.scrollLeft ?? 0, scroll_y: scrollRef.current?.scrollTop ?? 0,
    }), 300);
    return () => clearTimeout(t);
  }, [activeId, currentPage, zoom, totalPages]);

  const onScroll = useCallback(() => {
    // Continuous mode: the page nearest the top of the view becomes the current page.
    const el = scrollRef.current;
    if (scrollMode === 'continuous' && el) {
      const viewTop = el.getBoundingClientRect().top + el.clientHeight * 0.35;
      let found = 1;
      for (const [num, node] of [...pageRefs.current.entries()].sort((a, b) => a[0] - b[0])) {
        found = num;
        if (node.getBoundingClientRect().bottom > viewTop) break;
      }
      setCurrentPage(prev => (prev === found ? prev : found));
    }
    if (!activeId) return;
    setTimeout(() => void window.api.pdf.saveReadingState({
      document_id: activeId, last_page: currentPage, zoom_level: zoom,
      scroll_x: scrollRef.current?.scrollLeft ?? 0, scroll_y: scrollRef.current?.scrollTop ?? 0,
    }), 500);
  }, [activeId, currentPage, zoom, scrollMode]);

  // Single-page mode: scrolling past the bottom (or top) of a page flips to the next (or previous) one.
  const edgeScroll = useRef(0);
  const lastFlip = useRef(0);
  const pendingEdge = useRef<'top' | 'bottom' | null>(null);
  const onWheel = useCallback((e: React.WheelEvent) => {
    const el = scrollRef.current;
    if (scrollMode !== 'single' || !el || e.ctrlKey || e.metaKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
    const down = e.deltaY > 0;
    const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
    const atTop = el.scrollTop <= 0;
    if ((down && !atBottom) || (!down && !atTop)) { edgeScroll.current = 0; return; }
    const now = performance.now();
    if (now - lastFlip.current < 450) { edgeScroll.current = 0; return; } // ignore inertia right after a flip
    if (Math.sign(edgeScroll.current) !== Math.sign(e.deltaY)) edgeScroll.current = 0;
    edgeScroll.current += e.deltaY;
    if (Math.abs(edgeScroll.current) < 70) return;
    const target = currentPage + (down ? 1 : -1);
    edgeScroll.current = 0;
    if (target < 1 || target > totalPages) return;
    lastFlip.current = now;
    pendingEdge.current = down ? 'top' : 'bottom';
    setCurrentPage(target);
  }, [scrollMode, currentPage, totalPages]);

  const onPageNoteChange = (content: string) => {
    setPageNote(content);
    if (!activeId) return;
    clearTimeout(savePageNoteDebounced.current);
    savePageNoteDebounced.current = setTimeout(() => void window.api.pdf.savePageNote(activeId, currentPage, content), 500);
  };

  const addBookmark = () => {
    if (!activeId) return;
    setModal({
      title: 'Add Bookmark',
      fields: [
        { name: 'title', label: 'Title', defaultValue: `Page ${currentPage}`, required: true },
        { name: 'note', label: 'Note', placeholder: 'Optional note…', multiline: true },
      ],
      onSubmit: async ({ title, note }) => {
        const bm = await window.api.pdf.createBookmark(activeId, currentPage, title, note || undefined);
        setBookmarks(prev => [...prev, bm]);
        setModal(null);
      },
    });
  };

  const fitZoom = (mode: 'width' | 'page' | 'actual') => {
    if (!scrollRef.current || pageSize.w === 0) return;
    const area = scrollRef.current.clientWidth - 48, areaH = scrollRef.current.clientHeight - 48;
    if (mode === 'actual') setZoom(1);
    else if (mode === 'width') setZoom(Math.min(4, Math.max(0.25, area / pageSize.w)));
    else setZoom(Math.min(4, Math.max(0.25, Math.min(area / pageSize.w, areaH / pageSize.h))));
  };

  const onPanMouseDown = (e: React.MouseEvent) => {
    if (effectiveTool !== 'pan' || !scrollRef.current) return;
    e.preventDefault();
    panState.current = { active: true, x: e.clientX, y: e.clientY, sl: scrollRef.current.scrollLeft, st: scrollRef.current.scrollTop };
  };
  const onPanMouseMove = (e: React.MouseEvent) => {
    if (!panState.current.active || !scrollRef.current) return;
    scrollRef.current.scrollLeft = panState.current.sl - (e.clientX - panState.current.x);
    scrollRef.current.scrollTop = panState.current.st - (e.clientY - panState.current.y);
  };
  const onPanMouseUp = () => { panState.current.active = false; };

  // Arrow keys move the page: Up/Down scroll (Shift = a screenful), Left/Right scroll sideways when the
  // page is wider than the view and otherwise go to the previous/next page. In single-page mode,
  // Up/Down past the edge of a page flip to the neighbouring page, like the mouse wheel does.
  const onArrowKey = useCallback((key: 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight', shift: boolean): boolean => {
    const el = scrollRef.current;
    if (!el || !pdfDoc) return false;
    const step = shift ? el.clientHeight * 0.9 : 90;
    const vertical = key === 'ArrowUp' || key === 'ArrowDown';
    const dir = key === 'ArrowDown' || key === 'ArrowRight' ? 1 : -1;

    if (vertical) {
      const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
      const atTop = el.scrollTop <= 0;
      if (scrollMode === 'single' && ((dir > 0 && atBottom) || (dir < 0 && atTop))) {
        const now = performance.now();
        const target = currentPage + dir;
        if (now - lastFlip.current < 300 || target < 1 || target > totalPages) return true;
        lastFlip.current = now;
        pendingEdge.current = dir > 0 ? 'top' : 'bottom';
        setCurrentPage(target);
        return true;
      }
      el.scrollBy({ top: dir * step });
      return true;
    }

    if (el.scrollWidth > el.clientWidth + 2) {
      el.scrollBy({ left: dir * Math.max(90, step) });
      return true;
    }
    const target = currentPage + dir;
    if (target >= 1 && target <= totalPages) goToPage(target);
    return true;
  }, [pdfDoc, scrollMode, currentPage, totalPages, goToPage]);

  useReaderKeyboard({
    onArrowKey,
    tool, selectedId, currentPage, totalPages, onGoToPage: goToPage,
    onUndo: undo, onRedo: redo, onDeleteSelected: deleteSelected, onAddBookmark: addBookmark,
    onSetTool: setTool, onSetZoom: setZoom, onToggleSearch: () => setShowSearch(s => !s),
    onSetFocusMode: setFocusMode, onSetShowSearch: setShowSearch, onSetSpacePan: setSpacePan,
  });

  const handlePageRendered = useCallback((pageNum: number, size: { w: number; h: number }) => {
    if (pageNum !== currentPage) return;
    setPageSize(size);
    const edge = pendingEdge.current;
    const el = scrollRef.current;
    if (edge && el && scrollMode === 'single') {
      pendingEdge.current = null;
      el.scrollTop = edge === 'bottom' ? el.scrollHeight : 0;
    }
  }, [currentPage, scrollMode]);

  const jumpToPage = (raw: string) => {
    const n = parseInt(raw, 10);
    if (!Number.isNaN(n) && n >= 1 && n <= totalPages) goToPage(n);
    setPageJump('');
  };

  const openSnippetModal = async () => {
    const text = window.getSelection()?.toString().trim();
    if (!text) {
      setToast('Select text in the PDF first');
      return;
    }
    const courseNotes = docInfo?.course_id
      ? await window.api.notes.list(docInfo.course_id)
      : await window.api.notes.list();
    setSnippetModal({ text, notes: courseNotes });
  };

  const appendSnippetToNote = async (noteId: string | 'new') => {
    if (!snippetModal || !activeId || !docInfo) return;
    const quote = snippetModal.text.replace(/\n+/g, ' ').trim();
    const block = `\n\n> ${quote}\n\n*Source: ${docInfo.filename}, page ${currentPage}*\n`;
    if (noteId === 'new') {
      const note = await window.api.notes.create({
        title: `${docInfo.filename} — snippet p.${currentPage}`,
        content: block.trim(),
        course_id: docInfo.course_id,
        type: 'markdown',
        created_from: `pdf:${activeId}:${currentPage}`,
      });
      await window.api.notes.createLink({
        note_id: note.id,
        target_type: 'document',
        target_id: activeId,
        page: currentPage,
        snippet: quote,
      });
      setSnippetModal(null);
      navigate(`/notes/${note.id}`);
      return;
    }
    const note = await window.api.notes.get(noteId);
    if (!note) return;
    const updated = await window.api.notes.update(noteId, { content: `${note.content}${block}` });
    await window.api.notes.createLink({
      note_id: noteId,
      target_type: 'document',
      target_id: activeId,
      page: currentPage,
      snippet: quote,
    });
    setSnippetModal(null);
    navigate(`/notes/${updated.id}`);
  };

  if (loadError) {
    return (
      <div className="pdf-reader pdf-error">
        <div className="pdf-error-box">
          <h2>Could not open PDF</h2><p>{loadError}</p>
          <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
            <button className="btn btn-primary" onClick={() => navigate('/')}>Back to Dashboard</button>
            {activeId && <button className="btn btn-secondary" onClick={() => window.api.documents.openExternal(activeId)}>Open Externally</button>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`pdf-reader ${focusMode ? 'focus-mode' : ''}`}>
      {!focusMode && (
        <PdfReaderHeader tabs={tabs} activeId={activeId} activeTab={activeTab} docInfo={docInfo} saveStatus={saveStatus}
          onBack={() => navigate('/')} onSwitchTab={switchTab} onCloseTab={closeTab} onFocusMode={() => setFocusMode(true)}
          onExport={async () => {
            if (!activeId) return;
            try { setToast(`Exported to: ${await window.api.pdf.exportAnnotated(activeId)}`); }
            catch (e) { if (e instanceof Error && e.message !== 'Cancelled') setToast(e.message); }
          }}
          onOpenExternal={() => activeId && window.api.documents.openExternal(activeId)}
          onCreateNote={async () => {
            if (!activeId || !docInfo) return;
            const note = await window.api.notes.create({
              title: `${docInfo.filename} — page ${currentPage}`,
              content: `Notes on **${docInfo.filename}**, page ${currentPage}.\n\n`,
              course_id: docInfo.course_id,
              type: 'mixed',
              created_from: `pdf:${activeId}:${currentPage}`,
            });
            await window.api.notes.createLink({
              note_id: note.id,
              target_type: 'document',
              target_id: activeId,
              page: currentPage,
            });
            navigate(`/notes/${note.id}`);
          }}
          onCopySnippet={() => void openSnippetModal()}
          onAnnotateInNotebook={activeId ? async () => {
            try {
              setImportProgress({ phase: 'loading', current: 0, total: 1, message: 'Adding PDF to the course notebook…' });
              const { notebookId, pageId } = await importDocumentPdfToCourseNotebook(activeId, setImportProgress);
              navigate(`/notebooks/${notebookId}?page=${pageId}`);
            } catch (e) {
              if (e instanceof Error && e.message !== 'Cancelled') setToast(e.message);
            } finally {
              setImportProgress(null);
            }
          } : undefined} />
      )}
      {importProgress && <PdfImportModal progress={importProgress} />}
      {focusMode && <button className="pdf-focus-exit" onClick={() => setFocusMode(false)}>Exit Focus</button>}

      {!focusMode && (
        <PdfSearchPanels showSearch={showSearch} showSearchResults={showSearchResults} searchQuery={searchQuery}
          searchResults={searchResults} searchIndex={searchIndex} searchNoTextLayer={searchNoTextLayer}
          onSearchQueryChange={setSearchQuery} onSearch={runSearch}
          onGoToResult={goToResult} />
      )}

      <div className="pdf-reader-body">
        {showThumbs && pdfDoc && !focusMode && <PdfThumbnailSidebar pdfDoc={pdfDoc} totalPages={totalPages} currentPage={currentPage} onPageSelect={goToPage} />}
        {showOutline && pdfDoc && !focusMode && <PdfOutlinePanel pdfDoc={pdfDoc} onNavigate={goToPage} />}
        {showInfo && docInfo && !focusMode && <DocumentInfoPanel info={docInfo} />}

        <div className="pdf-split">
          <div className="pdf-split-main">
            {!focusMode && (
              <PdfReaderToolbar tool={tool} penColor={penColor} penWidth={penWidth} highlighterColor={highlighterColor}
                zoom={zoom} scrollMode={scrollMode} showThumbs={showThumbs} showOutline={showOutline} showInfo={showInfo}
                showBookmarks={showBookmarks} showNotes={showNotes} showWorkspace={showWorkspace} onSetTool={setTool} onSetPenColor={setPenColor}
                onSetHighlighterColor={setHighlighterColor} onSetPenWidth={setPenWidth} onSetZoom={setZoom} onFitZoom={fitZoom}
                onSetScrollMode={setScrollMode} onToggleThumbs={() => setShowThumbs(s => !s)} onToggleOutline={() => setShowOutline(s => !s)}
                onToggleInfo={() => setShowInfo(s => !s)} onToggleBookmarks={() => setShowBookmarks(s => !s)}
                onToggleNotes={() => setShowNotes(s => !s)} onToggleWorkspace={() => setShowWorkspace(s => !s)}
                onAddBookmark={addBookmark} onUndo={undo} onRedo={redo} />
            )}
            <div className={`pdf-scroll-area ${effectiveTool === 'pan' ? 'grab-pan' : ''} ${scrollMode === 'continuous' ? 'continuous' : ''}`}
              ref={scrollRef} onScroll={onScroll} onWheel={onWheel} onMouseDown={onPanMouseDown} onMouseMove={onPanMouseMove} onMouseUp={onPanMouseUp} onMouseLeave={onPanMouseUp}>
              {loading && <div className="pdf-loading">Loading PDF…</div>}
              {pdfDoc && scrollMode === 'single' && (
                <PdfPageView pdfDoc={pdfDoc} pageNum={currentPage} zoom={zoom} annotations={annotations} tool={tool}
                  penColor={penColor} penWidth={penWidth} highlighterColor={highlighterColor}
                  currentStroke={drawPage === currentPage ? currentStroke : []} selectedId={selectedId}
                  onPageRendered={handlePageRendered} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} />
              )}
              {pdfDoc && scrollMode === 'continuous' && (
                <div className="pdf-continuous-stack">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                    <PdfPageView key={p} pdfDoc={pdfDoc} pageNum={p} zoom={zoom} lazy annotations={annotations} tool={tool}
                      penColor={penColor} penWidth={penWidth} highlighterColor={highlighterColor}
                      currentStroke={drawPage === p ? currentStroke : []} selectedId={selectedId}
                      onMount={(num, el) => { if (el) pageRefs.current.set(num, el); else pageRefs.current.delete(num); }}
                      onPageRendered={handlePageRendered} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} />
                  ))}
                </div>
              )}
            </div>
            <div className="pdf-status-bar">
              <span>{activeTab?.filename ?? 'PDF'}</span>
              <span className="pdf-status-meta">{plural(annotations.length, 'annotation')} · {plural(annotatedPages, 'page')} · {plural(bookmarks.length, 'bookmark')}</span>
              <span className="pdf-page-nav">
                <button className="btn btn-secondary btn-sm" onClick={() => goToPage(1)} disabled={currentPage <= 1}>⏮</button>
                <button className="btn btn-secondary btn-sm" onClick={() => goToPage(Math.max(1, currentPage - 1))} disabled={currentPage <= 1}>‹</button>
                <input className="pdf-page-input" value={pageJump || String(currentPage)} onChange={e => setPageJump(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && jumpToPage(pageJump || String(currentPage))}
                  onBlur={() => jumpToPage(pageJump || String(currentPage))} aria-label="Page number" />
                <span>/ {totalPages}</span>
                <button className="btn btn-secondary btn-sm" onClick={() => goToPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage >= totalPages}>›</button>
                <button className="btn btn-secondary btn-sm" onClick={() => goToPage(totalPages)} disabled={currentPage >= totalPages}>⏭</button>
              </span>
            </div>
          </div>
          {showNotes && !focusMode && (
            <PdfNotesPanel currentPage={currentPage} pageNote={pageNote} notesWidth={notesWidth}
              onPageNoteChange={onPageNoteChange} onResize={setNotesWidth} />
          )}
          {showBookmarks && !focusMode && (
            <PdfBookmarksPanel bookmarks={bookmarks} onGoToPage={goToPage}
              onDelete={id => { void window.api.pdf.deleteBookmark(id); setBookmarks(prev => prev.filter(b => b.id !== id)); }} />
          )}
          {showWorkspace && !focusMode && (
            <StudyWorkspacePanel
              courseId={docInfo?.course_id ?? null}
              documentId={activeId}
              currentPage={currentPage}
              width={workspaceWidth}
              onResize={setWorkspaceWidth}
            />
          )}
        </div>
      </div>
      {modal && <ReaderInputModal title={modal.title} fields={modal.fields} onSubmit={modal.onSubmit} onClose={() => setModal(null)} />}
      {snippetModal && (
        <Modal title="Copy snippet to note" onClose={() => setSnippetModal(null)}>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>
            {snippetModal.text.slice(0, 160)}{snippetModal.text.length > 160 ? '…' : ''}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 240, overflow: 'auto' }}>
            <button className="btn btn-primary" onClick={() => void appendSnippetToNote('new')}>Create new note</button>
            {snippetModal.notes.map(n => (
              <button key={n.id} className="btn btn-secondary" onClick={() => void appendSnippetToNote(n.id)}>
                {n.title}
              </button>
            ))}
          </div>
        </Modal>
      )}
      {toast && <Toast message={toast} onClose={() => setToast('')} />}
    </div>
  );
}
