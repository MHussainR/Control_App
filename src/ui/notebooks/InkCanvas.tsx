import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { AnnotationType, PageStroke, ReaderTool, StrokePoint } from '@shared/types';
import { wrapAnnotationData } from '@shared/types';
import { renderAnnotationSvg } from '../reader/annotationRender';
import {
  DEFAULT_HIGHLIGHTER_COLOR,
  DEFAULT_PEN_COLOR,
  GROW_THRESHOLD,
  NOTEBOOK_PEN_COLORS,
  SCROLL_GROW_MARGIN,
  chunkHeight,
  maxStrokeY,
  pageWidth,
} from './notebookConstants';
import {
  asInkAnnotation,
  cloneStrokesForPaste,
  hitStrokeAt,
  insertSpaceInStrokes,
  snapInsertionY,
  isLockedStroke,
  normRect,
  strokeInMarquee,
  translateStroke,
} from './inkStrokeUtils';

type InkTool = ReaderTool | 'line' | 'rect' | 'text' | 'space';

const TOOLS: InkTool[] = ['select', 'pen', 'highlighter', 'line', 'rect', 'text', 'eraser', 'pan'];

/** Blank space the "space" tool inserts, in canvas px. */
const SPACE_SIZES = [
  { label: 'Small', px: 300 },
  { label: 'Half page', px: 560 },
  { label: 'Full page', px: 1123 },
];

export interface InkCanvasProps {
  pageId?: string;
  noteId?: string;
  initialStrokes?: PageStroke[];
  pageSize?: string;
  background?: string;
  canvasHeight?: number;
  scrollOffsetY?: number;
  variant?: 'fixed' | 'scroll';
  onStrokesChange?: (strokes: PageStroke[]) => void;
  onCanvasHeightChange?: (height: number) => void;
  onScrollOffsetChange?: (offset: number) => void;
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function InkCanvas({
  pageId,
  noteId,
  initialStrokes = [],
  pageSize = 'a4',
  background = 'blank',
  canvasHeight: canvasHeightProp,
  scrollOffsetY = 0,
  variant = 'scroll',
  onStrokesChange,
  onCanvasHeightChange,
  onScrollOffsetChange,
}: InkCanvasProps) {
  const chunk = chunkHeight(pageSize);
  const fixedH = chunk;
  const fillsWidth = variant === 'scroll';
  const [containerWidth, setContainerWidth] = useState(0);
  const sheetRef = useRef<HTMLDivElement>(null);
  const W = fillsWidth
    ? Math.max(320, containerWidth)
    : pageWidth(pageSize, containerWidth);
  const [canvasHeight, setCanvasHeight] = useState(
    variant === 'fixed' ? fixedH : (canvasHeightProp ?? chunk * 3),
  );
  const H = variant === 'fixed' ? fixedH : canvasHeight;

  const [strokes, setStrokes] = useState<PageStroke[]>(initialStrokes);
  const [tool, setTool] = useState<InkTool>('pen');
  const [penColor, setPenColor] = useState<string>(DEFAULT_PEN_COLOR);
  const [highlighterColor, setHighlighterColor] = useState<string>(DEFAULT_HIGHLIGHTER_COLOR);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [current, setCurrent] = useState<StrokePoint[]>([]);
  const [shape, setShape] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);
  const [marquee, setMarquee] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);
  const [spacePx, setSpacePx] = useState(SPACE_SIZES[1].px);
  const [spaceGuide, setSpaceGuide] = useState<number | null>(null);
  const lastInsert = useRef<{ before: PageStroke[]; beforeH: number; after: PageStroke[] } | null>(null);
  const drawing = useRef(false);
  const marqueeMode = useRef(false);
  const dragOffset = useRef<StrokePoint | null>(null);
  const dragSelection = useRef<Set<string>>(new Set());
  const moveSnapshot = useRef<PageStroke[] | null>(null);
  const clipboard = useRef<PageStroke[]>([]);
  const saveTimer = useRef<ReturnType<typeof setTimeout>>();
  const strokesRef = useRef(strokes);
  strokesRef.current = strokes;
  const scrollRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const restoredPageRef = useRef<string | undefined>();
  const targetId = pageId ?? noteId;
  const ownerId = pageId ?? noteId ?? 'local';

  const measureWidth = useCallback(() => {
    const scroll = scrollRef.current;
    const sheet = sheetRef.current;
    const w = sheet?.clientWidth || scroll?.clientWidth || 0;
    if (w > 0) setContainerWidth(w);
  }, []);

  useEffect(() => {
    const el = scrollRef.current ?? surfaceRef.current;
    if (!el) return;
    measureWidth();
    const ro = new ResizeObserver(() => measureWidth());
    ro.observe(el);
    if (sheetRef.current) ro.observe(sheetRef.current);
    return () => ro.disconnect();
  }, [variant, measureWidth, pageSize, fillsWidth]);

  useLayoutEffect(() => {
    if (!fillsWidth) return;
    measureWidth();
  }, [fillsWidth, measureWidth, pageId, noteId]);

  useEffect(() => {
    if (!fillsWidth) return;
    const t = requestAnimationFrame(() => measureWidth());
    return () => cancelAnimationFrame(t);
  }, [fillsWidth, measureWidth, pageId, noteId]);

  useEffect(() => {
    setStrokes(initialStrokes);
    setCurrent([]);
    setShape(null);
    setMarquee(null);
    setSelectedIds(new Set());
    drawing.current = false;
    restoredPageRef.current = undefined;
    if (variant === 'scroll' && canvasHeightProp) {
      setCanvasHeight(canvasHeightProp);
    } else if (variant === 'fixed') {
      setCanvasHeight(fixedH);
    }
  }, [targetId, initialStrokes, variant, fixedH]);

  useEffect(() => {
    if (variant === 'scroll' && canvasHeightProp) {
      setCanvasHeight(prev => Math.max(prev, canvasHeightProp));
    }
  }, [canvasHeightProp, variant]);

  useEffect(() => {
    if (variant !== 'scroll' || !scrollRef.current || !targetId) return;
    if (restoredPageRef.current !== targetId) {
      scrollRef.current.scrollTop = scrollOffsetY;
      restoredPageRef.current = targetId;
    }
  }, [targetId, scrollOffsetY, variant]);

  const persist = useCallback((next: PageStroke[]) => {
    const locked = strokesRef.current.filter(isLockedStroke);
    const missingLocked = locked.filter(s => !next.some(n => n.id === s.id));
    const merged = missingLocked.length ? [...missingLocked, ...next] : next;
    onStrokesChange?.(next);
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      if (pageId) void window.api.notebooks.saveStrokes(pageId, merged);
      if (noteId) void window.api.notes.saveStrokes(noteId, merged);
    }, 400);
  }, [onStrokesChange, pageId, noteId]);

  useEffect(() => () => clearTimeout(saveTimer.current), []);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    onScrollOffsetChange?.(el.scrollTop);
    if (variant !== 'scroll') return;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - SCROLL_GROW_MARGIN) {
      setCanvasHeight(prev => {
        const grown = prev + chunk;
        onCanvasHeightChange?.(grown);
        return grown;
      });
    }
  }, [variant, chunk, onCanvasHeightChange, onScrollOffsetChange]);

  const norm = (e: React.PointerEvent<SVGSVGElement>): StrokePoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
      p: e.pressure > 0 ? e.pressure : 0.5,
    };
  };

  const strokeColor = (type: AnnotationType) => {
    if (type === 'highlighter') return highlighterColor;
    if (type === 'image') return '#000000';
    return penColor;
  };

  const addStroke = (type: AnnotationType, data: string, lastY?: number) => {
    const stroke: PageStroke = {
      id: crypto.randomUUID(),
      page_id: ownerId,
      type,
      color: strokeColor(type),
      width: type === 'highlighter' ? 18 : 2.5,
      opacity: type === 'highlighter' ? 0.35 : 1,
      data,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setStrokes(prev => {
      const next = [...prev, stroke];
      persist(next);
      if (variant === 'scroll') {
        const y = lastY ?? maxStrokeY(next);
        if (y >= GROW_THRESHOLD) {
          setCanvasHeight(h => {
            const grown = h + chunk;
            onCanvasHeightChange?.(grown);
            return grown;
          });
        }
      }
      return next;
    });
  };

  const pasteImage = useCallback(async (file: File, at?: { x: number; y: number }) => {
    const src = await fileToDataUrl(file);
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Invalid image'));
      img.src = src;
    });
    const aspect = img.width / img.height;
    const w = 0.45;
    const h = Math.min(0.6, w / aspect);
    const x = at?.x ?? 0.1;
    const y = at?.y ?? 0.1;
    addStroke('image', wrapAnnotationData({ x, y, w, h, src }), y + h);
  }, [ownerId]);

  const pasteStrokes = useCallback((items: PageStroke[]) => {
    if (!items.length) return;
    const clones = cloneStrokesForPaste(items, ownerId);
    setStrokes(prev => {
      const next = [...prev, ...clones];
      persist(next);
      return next;
    });
    setSelectedIds(new Set(clones.map(s => s.id)));
  }, [ownerId, persist]);

  const deleteSelected = useCallback(() => {
    if (selectedIds.size === 0) return;
    setStrokes(prev => {
      const next = prev.filter(s => !selectedIds.has(s.id) || isLockedStroke(s));
      persist(next);
      return next;
    });
    setSelectedIds(new Set());
  }, [selectedIds, persist]);

  const copySelected = useCallback(() => {
    const picked = strokes.filter(s => selectedIds.has(s.id) && !isLockedStroke(s));
    if (!picked.length) return;
    clipboard.current = picked.map(s => ({ ...s }));
    void navigator.clipboard.writeText(JSON.stringify({ ink: 'masters-os', strokes: picked })).catch(() => {});
  }, [strokes, selectedIds]);

  const undo = () => {
    const ins = lastInsert.current;
    if (ins && strokesRef.current === ins.after) {
      lastInsert.current = null;
      setStrokes(ins.before);
      persist(ins.before);
      setCanvasHeight(ins.beforeH);
      onCanvasHeightChange?.(ins.beforeH);
      return;
    }
    setStrokes(prev => {
      const next = prev.slice(0, -1);
      persist(next);
      return next;
    });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key === 'c') {
        if (selectedIds.size === 0) return;
        e.preventDefault();
        copySelected();
        return;
      }
      if (mod && e.key === 'v') {
        e.preventDefault();
        if (clipboard.current.length) {
          pasteStrokes(clipboard.current);
        }
        return;
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedIds.size === 0) return;
        e.preventDefault();
        deleteSelected();
        return;
      }
      if (e.key === 'Escape') {
        setSelectedIds(new Set());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [copySelected, pasteStrokes, deleteSelected, selectedIds]);

  useEffect(() => {
    const onPaste = async (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select')) return;

      const items = [...e.clipboardData?.items ?? []];
      const imageItem = items.find(i => i.type.startsWith('image/'));
      if (imageItem) {
        e.preventDefault();
        const file = imageItem.getAsFile();
        if (file) await pasteImage(file);
        return;
      }
      const text = e.clipboardData?.getData('text');
      if (!text) return;
      try {
        const parsed = JSON.parse(text) as { ink?: string; strokes?: PageStroke[] };
        if (parsed.ink === 'masters-os' && parsed.strokes?.length) {
          e.preventDefault();
          pasteStrokes(parsed.strokes);
        }
      } catch {
        // not our clipboard format
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [pasteImage, pasteStrokes]);

  const activeColor = tool === 'highlighter' ? highlighterColor : penColor;

  const renderW = fillsWidth ? Math.max(320, containerWidth) : W;

  const sheet = (
    <div
      ref={sheetRef}
      className={`ink-canvas-sheet ${fillsWidth ? 'ink-canvas-bleed' : ''}`}
      style={fillsWidth ? { width: '100%', height: H } : { width: W, height: H }}
    >
      <div className={`nb-canvas-bg nb-bg-${background}`} style={{ width: '100%', height: H }} aria-hidden />
      <svg
        width={fillsWidth ? '100%' : renderW}
        height={H}
        viewBox={fillsWidth ? `0 0 ${renderW} ${H}` : undefined}
        className={`ink-canvas-svg ${tool === 'pan' ? 'pan-mode' : ''}`}
        onPointerDown={e => {
          if (tool === 'pan') return;
          e.currentTarget.setPointerCapture(e.pointerId);
          const pt = norm(e);

          if (tool === 'space') {
            const y = snapInsertionY(strokes, pt.y, H);
            const result = insertSpaceInStrokes(strokes, y, H, spacePx);
            lastInsert.current = { before: strokes, beforeH: H, after: result.strokes };
            setStrokes(result.strokes);
            persist(result.strokes);
            setCanvasHeight(result.canvasHeightPx);
            onCanvasHeightChange?.(result.canvasHeightPx);
            setSpaceGuide(null);
            return;
          }

          if (tool === 'select') {
            const hit = hitStrokeAt(strokes, pt.x, pt.y);
            if (hit) {
              const nextSel = e.shiftKey ? new Set([...selectedIds, hit.id]) : new Set([hit.id]);
              dragSelection.current = nextSel;
              setSelectedIds(nextSel);
              moveSnapshot.current = strokes.map(s => ({ ...s }));
              dragOffset.current = pt;
              drawing.current = true;
              return;
            }
            setSelectedIds(new Set());
            marqueeMode.current = true;
            drawing.current = true;
            setMarquee({ x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y });
            return;
          }

          if (tool === 'eraser') {
            const hit = hitStrokeAt(strokes, pt.x, pt.y);
            if (!hit) return;
            setStrokes(prev => {
              const next = prev.filter(s => s.id !== hit.id);
              persist(next);
              return next;
            });
            return;
          }
          if (tool === 'text') {
            const text = window.prompt('Text');
            if (text) addStroke('text', wrapAnnotationData({ x: pt.x, y: pt.y, content: text, fontSize: 16 }), pt.y);
            return;
          }
          if (tool === 'line' || tool === 'rect') {
            drawing.current = true;
            setShape({ x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y });
            return;
          }
          drawing.current = true;
          setCurrent([pt]);
        }}
        onPointerMove={e => {
          if (tool === 'space') {
            setSpaceGuide(snapInsertionY(strokes, norm(e).y, H));
            return;
          }
          if (!drawing.current) return;
          const pt = norm(e);

          if (tool === 'select' && dragOffset.current && dragSelection.current.size > 0) {
            const dx = pt.x - dragOffset.current.x;
            const dy = pt.y - dragOffset.current.y;
            dragOffset.current = pt;
            setStrokes(prev => prev.map(s => dragSelection.current.has(s.id) ? translateStroke(s, dx, dy) : s));
            return;
          }
          if (tool === 'select' && marqueeMode.current && marquee) {
            setMarquee({ ...marquee, x2: pt.x, y2: pt.y });
            return;
          }
          if (shape) {
            setShape({ ...shape, x2: pt.x, y2: pt.y });
            return;
          }
          setCurrent(prev => [...prev, pt]);
        }}
        onPointerUp={e => {
          if (!drawing.current) return;
          drawing.current = false;
          const pt = norm(e);

          if (tool === 'select') {
            if (marqueeMode.current && marquee) {
              const box = normRect(marquee.x1, marquee.y1, marquee.x2, marquee.y2);
              const ids = strokes.filter(s => strokeInMarquee(s, box)).map(s => s.id);
              setSelectedIds(new Set(ids));
              setMarquee(null);
              marqueeMode.current = false;
            } else if (moveSnapshot.current) {
              setStrokes(prev => {
                persist(prev);
                return prev;
              });
              moveSnapshot.current = null;
              dragOffset.current = null;
            }
            return;
          }

          if (shape) {
            addStroke(tool === 'rect' ? 'rect' : 'line', wrapAnnotationData({
              x1: shape.x1, y1: shape.y1, x2: pt.x, y2: pt.y,
            }), Math.max(shape.y1, pt.y));
            setShape(null);
            return;
          }
          const pts = [...current, pt];
          setCurrent([]);
          if (pts.length < 2) return;
          const maxY = pts.reduce((m, p) => Math.max(m, p.y), 0);
          addStroke(tool === 'highlighter' ? 'highlighter' : 'stroke', wrapAnnotationData({ points: pts }), maxY);
        }}
      >
        {tool === 'space' && spaceGuide !== null && (
          <g pointerEvents="none">
            <line x1={0} x2={renderW} y1={spaceGuide * H} y2={spaceGuide * H} stroke="var(--accent)" strokeWidth={2} strokeDasharray="8 6" />
            <rect x={0} y={spaceGuide * H} width={renderW} height={spacePx} fill="var(--accent)" fillOpacity={0.08} />
          </g>
        )}
        {strokes.map(s => renderAnnotationSvg(asInkAnnotation(s), renderW, H, selectedIds.has(s.id)))}
        {current.length > 1 && (
          <path
            d={current.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x * renderW} ${p.y * H}`).join(' ')}
            fill="none"
            stroke={activeColor}
            strokeWidth={tool === 'highlighter' ? 18 : 2.5}
            strokeOpacity={tool === 'highlighter' ? 0.35 : 1}
            strokeLinecap="round"
          />
        )}
        {shape && tool === 'line' && (
          <line             x1={shape.x1 * renderW} y1={shape.y1 * H} x2={shape.x2 * renderW} y2={shape.y2 * H} stroke={penColor} strokeWidth={2} />
        )}
        {shape && tool === 'rect' && (
          <rect
            x={Math.min(shape.x1, shape.x2) * renderW}
            y={Math.min(shape.y1, shape.y2) * H}
            width={Math.abs(shape.x2 - shape.x1) * renderW}
            height={Math.abs(shape.y2 - shape.y1) * H}
            fill="none"
            stroke={penColor}
            strokeWidth={2}
            strokeDasharray="4 4"
          />
        )}
        {marquee && (
          <rect
            x={Math.min(marquee.x1, marquee.x2) * renderW}
            y={Math.min(marquee.y1, marquee.y2) * H}
            width={Math.abs(marquee.x2 - marquee.x1) * renderW}
            height={Math.abs(marquee.y2 - marquee.y1) * H}
            fill="rgba(37,99,235,0.08)"
            stroke="#2563eb"
            strokeWidth={1}
            strokeDasharray="4 4"
          />
        )}
      </svg>
    </div>
  );

  const colorSwatches = tool === 'highlighter'
    ? [{ id: 'hl', label: 'HL', value: highlighterColor }]
    : NOTEBOOK_PEN_COLORS;

  return (
    <div className={`ink-canvas ${variant === 'scroll' ? 'ink-canvas-scrollable' : 'ink-canvas-fixed'}`}>
      <div className="ink-toolbar">
        {TOOLS.map(t => (
          <button key={t} type="button" className={`tool-btn ${tool === t ? 'active' : ''}`} onClick={() => setTool(t)}>{t}</button>
        ))}
        {variant === 'scroll' && (
          <>
            <button
              type="button"
              className={`tool-btn ${tool === 'space' ? 'active' : ''}`}
              title="Insert blank space: click where new room should open up; content below moves down"
              onClick={() => setTool('space')}
            >
              + space
            </button>
            {tool === 'space' && (
              <select
                className="form-select"
                style={{ width: 'auto', padding: '2px 6px', fontSize: 12 }}
                value={spacePx}
                onChange={e => setSpacePx(Number(e.target.value))}
              >
                {SPACE_SIZES.map(sz => <option key={sz.px} value={sz.px}>{sz.label}</option>)}
              </select>
            )}
          </>
        )}
        <div className="sep" />
        {colorSwatches.map(c => (
          <button
            key={c.id}
            type="button"
            className={`color-swatch ${(tool === 'highlighter' ? highlighterColor : penColor) === c.value ? 'active' : ''}`}
            style={{ background: c.value }}
            title={c.label}
            onClick={() => {
              if (tool === 'highlighter') setHighlighterColor(c.value);
              else setPenColor(c.value);
            }}
          />
        ))}
        {tool === 'highlighter' && (
          <>
            <button type="button" className="color-swatch" style={{ background: '#4ade80' }} title="Green HL"
              onClick={() => setHighlighterColor('#4ade80')} />
            <button type="button" className="color-swatch" style={{ background: '#60a5fa' }} title="Blue HL"
              onClick={() => setHighlighterColor('#60a5fa')} />
          </>
        )}
        <div className="sep" />
        <button type="button" className="tool-btn" onClick={undo}>Undo</button>
        {selectedIds.size > 0 && (
          <>
            <button type="button" className="tool-btn" onClick={copySelected}>Copy</button>
            <button type="button" className="tool-btn" onClick={deleteSelected}>Delete</button>
          </>
        )}
      </div>
      {variant === 'scroll' ? (
        <div
          className="ink-canvas-scroll"
          ref={scrollRef}
          tabIndex={0}
          onScroll={handleScroll}
          onClick={() => scrollRef.current?.focus()}
        >
          <div className={`ink-canvas-center ${fillsWidth ? 'ink-canvas-center-bleed' : ''}`}>{sheet}</div>
        </div>
      ) : (
        <div className="ink-surface" ref={surfaceRef} tabIndex={0}>{sheet}</div>
      )}
    </div>
  );
}
