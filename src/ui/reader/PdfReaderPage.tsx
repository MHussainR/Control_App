import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { pdfjsLib } from './pdfSetup';
import type { Annotation, Bookmark, ReaderTool, StrokePoint } from '@shared/types';
import { renderAnnotationSvg, hitTestAnnotation } from './annotationRender';
import './reader.css';

interface ReaderTab {
  documentId: string;
  filename: string;
}

const PEN_COLORS = ['#000000', '#2563eb', '#dc2626', '#16a34a'];
const PEN_WIDTHS = [1, 2, 3, 5, 8];

export function PdfReaderPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [tabs, setTabs] = useState<ReaderTab[]>([]);
  const [activeId, setActiveId] = useState<string | null>(id ?? null);

  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [pageSize, setPageSize] = useState({ w: 0, h: 0 });

  const [tool, setTool] = useState<ReaderTool>('pen');
  const [penColor, setPenColor] = useState('#2563eb');
  const [penWidth, setPenWidth] = useState(2.5);
  const [showThumbs, setShowThumbs] = useState(true);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ page: number; text: string }[]>([]);
  const [searchIndex, setSearchIndex] = useState(0);

  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [pageNote, setPageNote] = useState('');
  const [currentStroke, setCurrentStroke] = useState<StrokePoint[]>([]);
  const [shapeStart, setShapeStart] = useState<StrokePoint | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<StrokePoint | null>(null);

  const undoStack = useRef<Annotation[][]>([]);
  const redoStack = useRef<Annotation[][]>([]);
  const saveTimer = useRef<ReturnType<typeof setTimeout>>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  const pushUndo = useCallback((state: Annotation[]) => {
    undoStack.current.push([...state]);
    redoStack.current = [];
  }, []);

  const scheduleSave = useCallback((anns: Annotation[]) => {
    if (!activeId) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      void window.api.pdf.saveAnnotations(anns.map(a => ({
        id: a.id,
        document_id: a.document_id,
        page: a.page,
        type: a.type,
        color: a.color,
        width: a.width,
        opacity: a.opacity,
        data: a.data,
      })));
    }, 500);
  }, [activeId]);

  const updateAnnotations = useCallback((next: Annotation[]) => {
    pushUndo(annotations);
    setAnnotations(next);
    scheduleSave(next);
  }, [annotations, pushUndo, scheduleSave]);

  // Load tab on route change
  useEffect(() => {
    if (!id) return;
    setActiveId(id);
    window.api.documents.get(id).then(doc => {
      if (!doc) return;
      setTabs(prev => {
        if (prev.some(t => t.documentId === id)) return prev;
        return [...prev, { documentId: id, filename: doc.filename }];
      });
    });
  }, [id]);

  const switchTab = (documentId: string) => {
    setActiveId(documentId);
    navigate(`/reader/${documentId}`);
  };

  const closeTab = (documentId: string) => {
    setTabs(prev => prev.filter(t => t.documentId !== documentId));
    if (activeId === documentId) {
      const remaining = tabs.filter(t => t.documentId !== documentId);
      if (remaining.length > 0) switchTab(remaining[0].documentId);
      else navigate('/');
    }
  };

  // Load PDF document
  useEffect(() => {
    if (!activeId) return;
    let cancelled = false;

    (async () => {
      const [data, state, anns, bms] = await Promise.all([
        window.api.pdf.load(activeId),
        window.api.pdf.getReadingState(activeId),
        window.api.pdf.listAnnotations(activeId),
        window.api.pdf.listBookmarks(activeId),
      ]);
      if (cancelled) return;

      const loadingTask = pdfjsLib.getDocument({ data });
      const doc = await loadingTask.promise;
      if (cancelled) return;

      setPdfDoc(doc);
      setTotalPages(doc.numPages);
      setAnnotations(anns);
      setBookmarks(bms);
      undoStack.current = [];
      redoStack.current = [];

      const page = state?.last_page ?? 1;
      setCurrentPage(Math.min(page, doc.numPages));
      setZoom(state?.zoom_level ?? 1);
    })();

    return () => { cancelled = true; };
  }, [activeId]);

  // Load page note
  useEffect(() => {
    if (!activeId) return;
    window.api.pdf.getPageNote(activeId, currentPage).then(n => setPageNote(n?.content ?? ''));
  }, [activeId, currentPage]);

  // Render page
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    let cancelled = false;

    (async () => {
      const page = await pdfDoc.getPage(currentPage);
      if (cancelled) return;
      const viewport = page.getViewport({ scale: zoom });
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext('2d')!;
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      setPageSize({ w: viewport.width, h: viewport.height });
      await page.render({ canvasContext: ctx, viewport }).promise;
    })();

    return () => { cancelled = true; };
  }, [pdfDoc, currentPage, zoom]);

  // Save reading state
  useEffect(() => {
    if (!activeId || !totalPages) return;
    const t = setTimeout(() => {
      void window.api.pdf.saveReadingState({
        document_id: activeId,
        last_page: currentPage,
        zoom_level: zoom,
        scroll_x: 0,
        scroll_y: 0,
      });
    }, 300);
    return () => clearTimeout(t);
  }, [activeId, currentPage, zoom, totalPages]);

  const savePageNoteDebounced = useRef<ReturnType<typeof setTimeout>>();
  const onPageNoteChange = (content: string) => {
    setPageNote(content);
    if (!activeId) return;
    clearTimeout(savePageNoteDebounced.current);
    savePageNoteDebounced.current = setTimeout(() => {
      void window.api.pdf.savePageNote(activeId, currentPage, content);
    }, 500);
  };

  const pageAnnotations = annotations.filter(a => a.page === currentPage);

  const normPoint = (e: React.PointerEvent<SVGSVGElement>): StrokePoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pressure = e.pressure > 0 ? e.pressure : 0.5;
    return {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
      p: pressure,
    };
  };

  const addAnnotation = (ann: Annotation) => {
    updateAnnotations([...annotations, ann]);
  };

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (tool === 'pan') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = normPoint(e);

    if (tool === 'eraser') {
      const hit = [...pageAnnotations].reverse().find(a => hitTestAnnotation(a, pt.x, pt.y));
      if (hit) {
        updateAnnotations(annotations.filter(a => a.id !== hit.id));
        void window.api.pdf.deleteAnnotation(hit.id);
      }
      return;
    }

    if (tool === 'select') {
      const hit = [...pageAnnotations].reverse().find(a => hitTestAnnotation(a, pt.x, pt.y));
      setSelectedId(hit?.id ?? null);
      if (hit) setDragOffset(pt);
      drawing.current = true;
      return;
    }

    if (tool === 'text') {
      const content = prompt('Enter text:');
      if (content && activeId) {
        addAnnotation({
          id: crypto.randomUUID(),
          document_id: activeId,
          page: currentPage,
          type: 'text',
          color: penColor,
          width: penWidth,
          opacity: 1,
          data: JSON.stringify({ x: pt.x, y: pt.y, content, fontSize: 14 }),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
      }
      return;
    }

    if (['line', 'arrow', 'rect', 'ellipse'].includes(tool)) {
      setShapeStart(pt);
      drawing.current = true;
      return;
    }

    drawing.current = true;
    setCurrentStroke([pt]);
  };

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drawing.current) return;
    const pt = normPoint(e);

    if (tool === 'select' && selectedId && dragOffset) {
      const dx = pt.x - dragOffset.x;
      const dy = pt.y - dragOffset.y;
      setDragOffset(pt);
      setAnnotations(prev => prev.map(a => {
        if (a.id !== selectedId) return a;
        const data = JSON.parse(a.data);
        if (a.type === 'stroke' || a.type === 'highlighter') {
          data.points = data.points.map((p: StrokePoint) => ({ x: p.x + dx, y: p.y + dy, p: p.p }));
        } else if (a.type === 'text') {
          data.x += dx; data.y += dy;
        } else {
          data.x1 += dx; data.y1 += dy; data.x2 += dx; data.y2 += dy;
        }
        return { ...a, data: JSON.stringify(data), updated_at: new Date().toISOString() };
      }));
      return;
    }

    if (tool === 'pen' || tool === 'highlighter') {
      setCurrentStroke(prev => [...prev, pt]);
    }
  };

  const onPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drawing.current || !activeId) { drawing.current = false; return; }
    drawing.current = false;
    const pt = normPoint(e);

    if (tool === 'select') {
      scheduleSave(annotations);
      setDragOffset(null);
      return;
    }

    if (shapeStart && ['line', 'arrow', 'rect', 'ellipse'].includes(tool)) {
      addAnnotation({
        id: crypto.randomUUID(),
        document_id: activeId,
        page: currentPage,
        type: tool as Annotation['type'],
        color: penColor,
        width: penWidth,
        opacity: 1,
        data: JSON.stringify({ x1: shapeStart.x, y1: shapeStart.y, x2: pt.x, y2: pt.y }),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      setShapeStart(null);
      return;
    }

    if ((tool === 'pen' || tool === 'highlighter') && currentStroke.length > 1) {
      addAnnotation({
        id: crypto.randomUUID(),
        document_id: activeId,
        page: currentPage,
        type: tool === 'highlighter' ? 'highlighter' : 'stroke',
        color: tool === 'highlighter' ? '#facc15' : penColor,
        width: tool === 'highlighter' ? 20 : penWidth,
        opacity: tool === 'highlighter' ? 0.35 : 1,
        data: JSON.stringify({ points: currentStroke }),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    }
    setCurrentStroke([]);
  };

  const undo = () => {
    const prev = undoStack.current.pop();
    if (!prev) return;
    redoStack.current.push([...annotations]);
    setAnnotations(prev);
    scheduleSave(prev);
  };

  const redo = () => {
    const next = redoStack.current.pop();
    if (!next) return;
    undoStack.current.push([...annotations]);
    setAnnotations(next);
    scheduleSave(next);
  };

  const runSearch = async () => {
    if (!pdfDoc || !searchQuery.trim()) return;
    const results: { page: number; text: string }[] = [];
    for (let i = 1; i <= pdfDoc.numPages; i++) {
      const page = await pdfDoc.getPage(i);
      const content = await page.getTextContent();
      const text = content.items.map(item => ('str' in item ? item.str : '')).join(' ');
      if (text.toLowerCase().includes(searchQuery.toLowerCase())) {
        const idx = text.toLowerCase().indexOf(searchQuery.toLowerCase());
        const snippet = text.substring(Math.max(0, idx - 30), idx + searchQuery.length + 30);
        results.push({ page: i, text: `...${snippet}...` });
      }
    }
    setSearchResults(results);
    setSearchIndex(0);
    if (results.length > 0) setCurrentPage(results[0].page);
  };

  const addBookmark = async () => {
    if (!activeId) return;
    const title = prompt('Bookmark title:', `Page ${currentPage}`);
    if (!title) return;
    const bm = await window.api.pdf.createBookmark(activeId, currentPage, title);
    setBookmarks(prev => [...prev, bm]);
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'z') { e.preventDefault(); undo(); }
      if (e.ctrlKey && e.shiftKey && (e.key === 'Z' || e.key === 'z')) { e.preventDefault(); redo(); }
      if (e.key === 'PageUp') { e.preventDefault(); setCurrentPage(p => Math.max(1, p - 1)); }
      if (e.key === 'PageDown') { e.preventDefault(); setCurrentPage(p => Math.min(totalPages, p + 1)); }
      if (e.ctrlKey && e.key === 'f') { e.preventDefault(); setShowSearch(s => !s); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  });

  const activeTab = tabs.find(t => t.documentId === activeId);

  return (
    <div className="pdf-reader">
      <div className="pdf-reader-header">
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/')}>← Back</button>
        <div className="pdf-tabs">
          {tabs.map(tab => (
            <div key={tab.documentId}
              className={`pdf-tab ${tab.documentId === activeId ? 'active' : ''}`}
              onClick={() => switchTab(tab.documentId)}>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{tab.filename}</span>
              <button className="pdf-tab-close" onClick={e => { e.stopPropagation(); closeTab(tab.documentId); }}>×</button>
            </div>
          ))}
        </div>
        <button className="btn btn-secondary btn-sm" onClick={async () => {
          if (!activeId) return;
          try {
            const path = await window.api.pdf.exportAnnotated(activeId);
            alert(`Exported to:\n${path}`);
          } catch (e) {
            if (e instanceof Error && e.message !== 'Cancelled') alert(e.message);
          }
        }}>Export PDF</button>
        <button className="btn btn-secondary btn-sm" onClick={() => activeId && window.api.documents.openExternal(activeId)}>
          Open Externally
        </button>
      </div>

      {showSearch && (
        <div className="pdf-search-bar">
          <input className="form-input" style={{ flex: 1 }} value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && runSearch()}
            placeholder="Search in PDF…" autoFocus />
          <button className="btn btn-primary btn-sm" onClick={runSearch}>Search</button>
          {searchResults.length > 0 && (
            <>
              <span style={{ fontSize: 12 }}>{searchIndex + 1} / {searchResults.length}</span>
              <button className="btn btn-secondary btn-sm" onClick={() => {
                const next = (searchIndex + 1) % searchResults.length;
                setSearchIndex(next);
                setCurrentPage(searchResults[next].page);
              }}>Next</button>
            </>
          )}
          {searchResults.length === 0 && searchQuery && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>No results</span>}
        </div>
      )}

      <div className="pdf-reader-body">
        {showThumbs && pdfDoc && (
          <div className="pdf-sidebar">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <ThumbnailItem key={p} pdfDoc={pdfDoc} pageNum={p} active={p === currentPage}
                onClick={() => setCurrentPage(p)} />
            ))}
          </div>
        )}

        <div className="pdf-split">
          <div className="pdf-split-main">
            <div className="pdf-toolbar">
              {(['pan', 'pen', 'highlighter', 'eraser', 'select', 'text', 'line', 'arrow', 'rect', 'ellipse'] as ReaderTool[]).map(t => (
                <button key={t} className={`tool-btn ${tool === t ? 'active' : ''}`}
                  onClick={() => setTool(t)} title={t}>
                  {t === 'pan' ? '🖱' : t === 'pen' ? '✎' : t === 'highlighter' ? '🖍' : t === 'eraser' ? '⌫' : t === 'select' ? '◇' : t === 'text' ? 'T' : t === 'line' ? '─' : t === 'arrow' ? '↗' : t === 'rect' ? '▭' : '○'}
                </button>
              ))}
              <div className="sep" />
              {PEN_COLORS.map(c => (
                <button key={c} className={`color-swatch ${penColor === c ? 'active' : ''}`}
                  style={{ background: c }} onClick={() => setPenColor(c)} />
              ))}
              <select value={penWidth} onChange={e => setPenWidth(Number(e.target.value))} style={{ fontSize: 12 }}>
                {PEN_WIDTHS.map(w => <option key={w} value={w}>{w}px</option>)}
              </select>
              <div className="sep" />
              <button className="tool-btn" onClick={() => setZoom(z => Math.max(0.5, z - 0.25))}>−</button>
              <span style={{ fontSize: 12, minWidth: 40, textAlign: 'center' }}>{Math.round(zoom * 100)}%</span>
              <button className="tool-btn" onClick={() => setZoom(z => Math.min(4, z + 0.25))}>+</button>
              <button className="tool-btn" onClick={() => setZoom(1)}>100%</button>
              <div className="sep" />
              <button className={`tool-btn ${showThumbs ? 'active' : ''}`} onClick={() => setShowThumbs(s => !s)}>Pages</button>
              <button className={`tool-btn ${showBookmarks ? 'active' : ''}`} onClick={() => setShowBookmarks(s => !s)}>★</button>
              <button className={`tool-btn ${showNotes ? 'active' : ''}`} onClick={() => setShowNotes(s => !s)}>Notes</button>
              <button className="tool-btn" onClick={addBookmark}>+ Bookmark</button>
              <button className="tool-btn" onClick={undo} title="Undo">↶</button>
              <button className="tool-btn" onClick={redo} title="Redo">↷</button>
            </div>

            <div className="pdf-scroll-area">
              <div className="pdf-page-wrap" style={{ width: pageSize.w, height: pageSize.h }}>
                <canvas ref={canvasRef} />
                <svg className={`pdf-annotation-layer ${tool === 'pan' ? 'pan-mode' : ''}`}
                  width={pageSize.w} height={pageSize.h}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  style={{ pointerEvents: tool === 'pan' ? 'none' : 'auto' }}>
                  {pageAnnotations.map(a => renderAnnotationSvg(a, pageSize.w, pageSize.h))}
                  {currentStroke.length > 1 && (
                    <path
                      d={currentStroke.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x * pageSize.w} ${p.y * pageSize.h}`).join(' ')}
                      fill="none" stroke={tool === 'highlighter' ? '#facc15' : penColor}
                      strokeWidth={tool === 'highlighter' ? 20 : penWidth}
                      strokeOpacity={tool === 'highlighter' ? 0.35 : 1}
                      strokeLinecap="round" strokeLinejoin="round"
                    />
                  )}
                </svg>
              </div>
            </div>

            <div className="pdf-status-bar">
              <span>{activeTab?.filename ?? 'PDF'}</span>
              <span>Page {currentPage} / {totalPages}</span>
            </div>
          </div>

          {showNotes && (
            <div className="pdf-split-note">
              <div style={{ padding: '8px 12px', fontSize: 12, fontWeight: 600, borderBottom: '1px solid var(--border)' }}>
                Page {currentPage} Note
              </div>
              <textarea value={pageNote} onChange={e => onPageNoteChange(e.target.value)}
                placeholder="Add a note for this page…" />
            </div>
          )}

          {showBookmarks && (
            <div className="pdf-sidebar right">
              <div style={{ padding: 12, fontWeight: 600, fontSize: 13 }}>Bookmarks</div>
              {bookmarks.length === 0 && <p style={{ padding: 12, fontSize: 12, color: 'var(--text-muted)' }}>No bookmarks yet.</p>}
              {bookmarks.map(bm => (
                <div key={bm.id} className="list-item" onClick={() => setCurrentPage(bm.page)}>
                  <div>
                    <div>{bm.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Page {bm.page}</div>
                  </div>
                  <button className="btn btn-danger btn-sm" onClick={e => {
                    e.stopPropagation();
                    void window.api.pdf.deleteBookmark(bm.id);
                    setBookmarks(prev => prev.filter(b => b.id !== bm.id));
                  }}>×</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ThumbnailItem({ pdfDoc, pageNum, active, onClick }: {
  pdfDoc: PDFDocumentProxy; pageNum: number; active: boolean; onClick: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const page = await pdfDoc.getPage(pageNum);
      if (cancelled || !canvasRef.current) return;
      const viewport = page.getViewport({ scale: 0.2 });
      const canvas = canvasRef.current;
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: canvas.getContext('2d')!, viewport }).promise;
    })();
    return () => { cancelled = true; };
  }, [pdfDoc, pageNum]);

  return (
    <div className={`pdf-thumbnail ${active ? 'active' : ''}`} onClick={onClick}>
      <canvas ref={canvasRef} />
      <div className="pdf-thumbnail-label">{pageNum}</div>
    </div>
  );
}
