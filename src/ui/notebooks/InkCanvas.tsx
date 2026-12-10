import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { AnnotationType, PageStroke, ReaderTool, StrokePoint } from '@shared/types';
import { NOTEBOOK_GRID_LIMITS, wrapAnnotationData } from '@shared/types';
import { renderAnnotationSvg } from '../reader/annotationRender';
import { ERASER_RADIUS_PX, SELECT_RADIUS_PX } from '../../utils/annotationHit';
import {
  DEFAULT_HIGHLIGHTER_COLOR,
  DEFAULT_PEN_COLOR,
  GROW_THRESHOLD,
  NOTEBOOK_PEN_COLORS,
  SCROLL_GROW_MARGIN,
  bgSizePx,
  chunkHeight,
  maxStrokeY,
  pageWidth,
  sheetSize,
} from './notebookConstants';
import {
  asInkAnnotation,
  cloneStrokesForPaste,
  hitStrokeAt,
  hitStrokesAt,
  insertSpaceInStrokes,
  rescaleStrokesForGrowth,
  snapInsertionY,
  isLockedStroke,
  normRect,
  strokeInMarquee,
  translateStroke,
} from './inkStrokeUtils';

type InkTool = ReaderTool | 'line' | 'rect' | 'ellipse' | 'text' | 'space';

/** Toolbar layout: move, then drawing tools with the eraser beside them, then shapes, then text. */
const TOOL_GROUPS: { tool: InkTool; icon: string }[][] = [
  [{ tool: 'select', icon: '◇' }, { tool: 'pan', icon: '✋' }],
  [{ tool: 'pen', icon: '✎' }, { tool: 'highlighter', icon: '🖍' }, { tool: 'eraser', icon: '⌫' }],
  [{ tool: 'line', icon: '─' }, { tool: 'rect', icon: '▭' }, { tool: 'ellipse', icon: '○' }],
  [{ tool: 'text', icon: 'T' }],
];

const PEN_WIDTH = { min: 0.5, max: 12, step: 0.5, default: 2.5 };
const HIGHLIGHTER_WIDTH = { min: 8, max: 40, step: 1, default: 18 };
const WIDTH_KEY = 'controldesk.notebook.width';

function loadWidth(kind: 'pen' | 'highlighter', fallback: number): number {
  try {
    const n = Number(localStorage.getItem(`${WIDTH_KEY}.${kind}`));
    const lim = kind === 'pen' ? PEN_WIDTH : HIGHLIGHTER_WIDTH;
    return Number.isFinite(n) && n >= lim.min && n <= lim.max ? n : fallback;
  } catch {
    return fallback;
  }
}

function saveWidth(kind: 'pen' | 'highlighter', value: number): void {
  try { localStorage.setItem(`${WIDTH_KEY}.${kind}`, String(value)); } catch { /* not remembered */ }
}

const ZOOM_KEY = 'controldesk.notebook.zoom';

/** Zoom the user last chose for this page, falling back to their last choice anywhere, then "fit". */
function loadZoom(pageKey: string | undefined): 'fit' | number {
  try {
    const raw = (pageKey && localStorage.getItem(`${ZOOM_KEY}.${pageKey}`)) || localStorage.getItem(ZOOM_KEY);
    if (!raw || raw === 'fit') return 'fit';
    const n = Number(raw);
    return Number.isFinite(n) && n >= MIN_ZOOM && n <= MAX_ZOOM ? n : 'fit';
  } catch {
    return 'fit';
  }
}

function saveZoom(pageKey: string | undefined, zoom: 'fit' | number): void {
  try {
    const value = String(zoom);
    localStorage.setItem(ZOOM_KEY, value);
    if (pageKey) localStorage.setItem(`${ZOOM_KEY}.${pageKey}`, value);
  } catch {
    // storage unavailable: zoom just won't be remembered
  }
}

const MIN_ZOOM = 0.25;
const MAX_ZOOM = 3;
/** Must match `.ink-canvas-center-grid` padding in global.css. */
const GRID_PADDING = 16;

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
  /** Spacing of the background rules/grid in px (0 = default for the background). */
  bgSize?: number;
  canvasHeight?: number;
  scrollOffsetY?: number;
  variant?: 'fixed' | 'scroll' | 'grid';
  /** Grid variant: how many sheets wide/tall the page currently is. */
  gridCols?: number;
  gridRows?: number;
  onGridChange?: (cols: number, rows: number) => void;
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
  bgSize = 0,
  canvasHeight: canvasHeightProp,
  scrollOffsetY = 0,
  variant = 'scroll',
  gridCols: gridColsProp = NOTEBOOK_GRID_LIMITS.defaultCols,
  gridRows: gridRowsProp = 1,
  onGridChange,
  onStrokesChange,
  onCanvasHeightChange,
  onScrollOffsetChange,
}: InkCanvasProps) {
  const chunk = chunkHeight(pageSize);
  const fixedH = chunk;
  const fillsWidth = variant === 'scroll';
  const [containerWidth, setContainerWidth] = useState(0);
  const sheetRef = useRef<HTMLDivElement>(null);
  const isGrid = variant === 'grid';
  const sheet1 = sheetSize(pageSize);
  const [gridCols, setGridCols] = useState(gridColsProp);
  const [gridRows, setGridRows] = useState(gridRowsProp);
  const [zoomSetting, setZoomSetting] = useState<'fit' | number>(() => loadZoom(pageId ?? noteId));
  const W = isGrid
    ? gridCols * sheet1.w
    : fillsWidth
      ? Math.max(320, containerWidth)
      : pageWidth(pageSize, containerWidth);
  const [canvasHeight, setCanvasHeight] = useState(
    variant === 'fixed' ? fixedH : (canvasHeightProp ?? chunk * 3),
  );
  const H = isGrid ? gridRows * sheet1.h : variant === 'fixed' ? fixedH : canvasHeight;
  const zoom = !isGrid ? 1 : zoomSetting === 'fit'
    ? Math.min(1, Math.max(0.1, (containerWidth - 32) / W))
    : zoomSetting;
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const zoomTouched = useRef(false);
  const zoomAnchor = useRef<{ contentX: number; contentY: number; cx: number; cy: number } | null>(null);
  const panDrag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);

  const [strokes, setStrokes] = useState<PageStroke[]>(initialStrokes);
  const [tool, setTool] = useState<InkTool>('pen');
  const [penColor, setPenColor] = useState<string>(DEFAULT_PEN_COLOR);
  const [highlighterColor, setHighlighterColor] = useState<string>(DEFAULT_HIGHLIGHTER_COLOR);
  const [penWidth, setPenWidthState] = useState(() => loadWidth('pen', PEN_WIDTH.default));
  const [highlighterWidth, setHighlighterWidthState] = useState(() => loadWidth('highlighter', HIGHLIGHTER_WIDTH.default));
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [current, setCurrent] = useState<StrokePoint[]>([]);
  const [shape, setShape] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);
  const [marquee, setMarquee] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);
  const [spacePx, setSpacePx] = useState(SPACE_SIZES[1].px);
  const [spaceGuide, setSpaceGuide] = useState<number | null>(null);
  const lastInsert = useRef<{ before: PageStroke[]; beforeH: number; beforeGrid?: { cols: number; rows: number }; after: PageStroke[] } | null>(null);
  const [eraserPos, setEraserPos] = useState<{ x: number; y: number } | null>(null);
  const eraseGesture = useRef<{ before: PageStroke[] } | null>(null);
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
    const w = isGrid ? (scroll?.clientWidth || 0) : (sheet?.clientWidth || scroll?.clientWidth || 0);
    if (w > 0) setContainerWidth(w);
  }, [isGrid]);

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
    // Only a new page (or freshly loaded strokes) may replace what is on screen: the loaded
    // strokes are stale after any edit, and re-applying them would throw those edits away.
  }, [targetId, initialStrokes]);

  useEffect(() => {
    if (variant === 'scroll' && canvasHeightProp) {
      setCanvasHeight(canvasHeightProp);
    } else if (variant === 'fixed') {
      setCanvasHeight(fixedH);
    }
  }, [targetId, variant, fixedH]);

  useEffect(() => {
    setGridCols(gridColsProp);
    setGridRows(gridRowsProp);
  }, [targetId, gridColsProp, gridRowsProp]);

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

  /** Zooms by `factor`, keeping the point (cx, cy) of the scroll viewport fixed (default: its centre). */
  const zoomAt = useCallback((factor: number, cx?: number, cy?: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const current = zoomRef.current;
    const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, current * factor));
    if (Math.abs(next - current) < 0.0005) return;
    const px = cx ?? el.clientWidth / 2;
    const py = cy ?? el.clientHeight / 2;
    zoomAnchor.current = {
      contentX: (el.scrollLeft + px - GRID_PADDING) / current,
      contentY: (el.scrollTop + py - GRID_PADDING) / current,
      cx: px,
      cy: py,
    };
    zoomRef.current = next;
    zoomTouched.current = true;
    setZoomSetting(next);
  }, []);

  // Touchpad pinch arrives as a Ctrl + wheel event (so does Ctrl + two-finger scroll or Ctrl + mouse wheel).
  useEffect(() => {
    const el = scrollRef.current;
    if (!isGrid || !el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      // Pinch deltas are small; a mouse wheel notch is ~100, so cap each event to keep zoom controllable.
      const delta = Math.max(-40, Math.min(40, e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY));
      zoomAt(Math.exp(-delta * 0.01), e.clientX - rect.left, e.clientY - rect.top);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [isGrid, targetId, zoomAt]);

  useEffect(() => {
    if (!isGrid || !zoomTouched.current) return;
    saveZoom(targetId, zoomSetting);
  }, [zoomSetting, isGrid, targetId]);

  // After a zoom change, keep the point under the pointer where it was.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    const a = zoomAnchor.current;
    if (!el || !a) return;
    zoomAnchor.current = null;
    el.scrollLeft = a.contentX * zoom + GRID_PADDING - a.cx;
    el.scrollTop = a.contentY * zoom + GRID_PADDING - a.cy;
  }, [zoom]);

  const pendingSave = useRef<(() => void) | null>(null);
  const flushSave = useCallback(() => {
    clearTimeout(saveTimer.current);
    const job = pendingSave.current;
    pendingSave.current = null;
    job?.();
  }, []);

  const persist = useCallback((next: PageStroke[]) => {
    const locked = strokesRef.current.filter(isLockedStroke);
    const missingLocked = locked.filter(s => !next.some(n => n.id === s.id));
    const merged = missingLocked.length ? [...missingLocked, ...next] : next;
    onStrokesChange?.(next);
    clearTimeout(saveTimer.current);
    pendingSave.current = () => {
      if (pageId) void window.api.notebooks.saveStrokes(pageId, merged);
      if (noteId) void window.api.notes.saveStrokes(noteId, merged);
    };
    saveTimer.current = setTimeout(() => flushSave(), 400);
  }, [onStrokesChange, pageId, noteId, flushSave]);

  // Write (never drop) an outstanding save when the page is switched away from or the app closes.
  useEffect(() => {
    window.addEventListener('beforeunload', flushSave);
    return () => {
      window.removeEventListener('beforeunload', flushSave);
      flushSave();
    };
  }, [flushSave]);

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
      width: type === 'highlighter' ? highlighterWidth : penWidth,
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
    let w = 0.45;
    let h = Math.min(0.6, w / aspect);
    let x = at?.x ?? 0.1;
    let y = at?.y ?? 0.1;
    if (isGrid) {
      // Real pixels: at most 60% of a sheet's width, in its true aspect ratio, near the top-left.
      const wPx = Math.min(img.width, sheet1.w * 0.6);
      w = wPx / W;
      h = wPx / aspect / H;
      x = at?.x ?? (sheet1.w * 0.1) / W;
      y = at?.y ?? (sheet1.h * 0.1) / H;
    }
    addStroke('image', wrapAnnotationData({ x, y, w, h, src }), y + h);
  }, [ownerId, isGrid, W, H, sheet1.w, sheet1.h]);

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

  /** Adds sheets to the right (columns) and/or bottom (rows); existing ink keeps its exact position. */
  const expandGrid = (dCols: number, dRows: number) => {
    const cols = Math.min(NOTEBOOK_GRID_LIMITS.maxCols, gridCols + dCols);
    const rows = Math.min(NOTEBOOK_GRID_LIMITS.maxRows, gridRows + dRows);
    if (cols === gridCols && rows === gridRows) return;
    const next = rescaleStrokesForGrowth(
      strokes,
      { w: gridCols * sheet1.w, h: gridRows * sheet1.h },
      { w: cols * sheet1.w, h: rows * sheet1.h },
    );
    lastInsert.current = { before: strokes, beforeH: H, beforeGrid: { cols: gridCols, rows: gridRows }, after: next };
    setStrokes(next);
    persist(next);
    setGridCols(cols);
    setGridRows(rows);
    onGridChange?.(cols, rows);
  };

  const undo = () => {
    const ins = lastInsert.current;
    if (ins && strokesRef.current === ins.after) {
      lastInsert.current = null;
      setStrokes(ins.before);
      persist(ins.before);
      if (ins.beforeGrid) {
        setGridCols(ins.beforeGrid.cols);
        setGridRows(ins.beforeGrid.rows);
        onGridChange?.(ins.beforeGrid.cols, ins.beforeGrid.rows);
      } else {
        setCanvasHeight(ins.beforeH);
        onCanvasHeightChange?.(ins.beforeH);
      }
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

  /** Removes every stroke the eraser ring touches at `pt` (normalised canvas coordinates). */
  const eraseAt = (pt: StrokePoint) => {
    const current = strokesRef.current;
    const hits = hitStrokesAt(current, pt.x, pt.y, renderW, H, ERASER_RADIUS_PX / zoom);
    if (hits.length === 0) return;
    const ids = new Set(hits.map(s => s.id));
    const next = current.filter(s => !ids.has(s.id));
    if (!eraseGesture.current) eraseGesture.current = { before: current };
    lastInsert.current = { before: eraseGesture.current.before, beforeH: H, after: next };
    strokesRef.current = next;
    setStrokes(next);
    persist(next);
  };

  const activeColor = tool === 'highlighter' ? highlighterColor : penColor;

  const renderW = fillsWidth ? Math.max(320, containerWidth) : W;

  const sheet = (
    <div
      ref={sheetRef}
      className={`ink-canvas-sheet ${fillsWidth ? 'ink-canvas-bleed' : ''} ${isGrid ? 'ink-canvas-grid' : ''}`}
      style={isGrid
        ? { width: W * zoom, height: H * zoom }
        : fillsWidth ? { width: '100%', height: H } : { width: W, height: H }}
    >
      {isGrid ? (
        <div className="nb-sheet-cells" aria-hidden>
          {Array.from({ length: gridCols * gridRows }, (_, i) => (
            <div
              key={i}
              className={`nb-sheet nb-bg-${background}`}
              style={{
                '--nb-bg-size': `${bgSizePx(background, bgSize)}px`,
                left: `${((i % gridCols) * 100) / gridCols}%`,
                top: `${(Math.floor(i / gridCols) * 100) / gridRows}%`,
                width: `${100 / gridCols}%`,
                height: `${100 / gridRows}%`,
              } as React.CSSProperties}
            >
              <span className="nb-sheet-label">{i + 1}</span>
            </div>
          ))}
        </div>
      ) : (
        <div
          className={`nb-canvas-bg nb-bg-${background}`}
          style={{ width: '100%', height: H, '--nb-bg-size': `${bgSizePx(background, bgSize)}px` } as React.CSSProperties}
          aria-hidden
        />
      )}
      <svg
        width={isGrid ? W * zoom : fillsWidth ? '100%' : renderW}
        height={isGrid ? H * zoom : H}
        viewBox={isGrid || fillsWidth ? `0 0 ${renderW} ${H}` : undefined}
        className={`ink-canvas-svg ${tool === 'pan' ? 'pan-mode' : ''}`}
        onPointerDown={e => {
          if (tool === 'pan' || e.button === 1) return;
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
            const hit = hitStrokeAt(strokes, pt.x, pt.y, renderW, H, SELECT_RADIUS_PX / zoom);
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
            // Press and drag to erase everything the eraser ring touches; one Undo restores the whole gesture.
            drawing.current = true;
            eraseGesture.current = null;
            eraseAt(pt);
            return;
          }
          if (tool === 'text') {
            const text = window.prompt('Text');
            if (text) addStroke('text', wrapAnnotationData({ x: pt.x, y: pt.y, content: text, fontSize: 16 }), pt.y);
            return;
          }
          if (tool === 'line' || tool === 'rect' || tool === 'ellipse') {
            drawing.current = true;
            setShape({ x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y });
            return;
          }
          drawing.current = true;
          setCurrent([pt]);
        }}
        onPointerMove={e => {
          if (tool === 'eraser') {
            const p = norm(e);
            setEraserPos({ x: p.x, y: p.y });
            if (drawing.current) eraseAt(p);
            return;
          }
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

          if (tool === 'eraser') {
            eraseGesture.current = null;
            return;
          }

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
            addStroke(tool === 'rect' ? 'rect' : tool === 'ellipse' ? 'ellipse' : 'line', wrapAnnotationData({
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
        {tool === 'eraser' && eraserPos && (
          <circle
            cx={eraserPos.x * renderW}
            cy={eraserPos.y * H}
            r={ERASER_RADIUS_PX / zoom}
            fill="rgba(128,128,128,0.12)"
            stroke="rgba(128,128,128,0.9)"
            strokeWidth={1 / zoom}
            pointerEvents="none"
          />
        )}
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
            strokeWidth={tool === 'highlighter' ? highlighterWidth : penWidth}
            strokeOpacity={tool === 'highlighter' ? 0.35 : 1}
            strokeLinecap="round"
          />
        )}
        {shape && tool === 'line' && (
          <line             x1={shape.x1 * renderW} y1={shape.y1 * H} x2={shape.x2 * renderW} y2={shape.y2 * H} stroke={penColor} strokeWidth={2} />
        )}
        {shape && tool === 'ellipse' && (
          <ellipse
            cx={((shape.x1 + shape.x2) / 2) * renderW}
            cy={((shape.y1 + shape.y2) / 2) * H}
            rx={(Math.abs(shape.x2 - shape.x1) / 2) * renderW}
            ry={(Math.abs(shape.y2 - shape.y1) / 2) * H}
            fill="none"
            stroke={penColor}
            strokeWidth={2}
            strokeDasharray="4 4"
          />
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

  const setPenWidth = (v: number) => { setPenWidthState(v); saveWidth('pen', v); };
  const setHighlighterWidth = (v: number) => { setHighlighterWidthState(v); saveWidth('highlighter', v); };
  const widthTool = tool === 'highlighter' ? 'highlighter' : (tool === 'pen' || tool === 'line' || tool === 'rect' || tool === 'ellipse') ? 'pen' : null;
  const widthLimits = widthTool === 'highlighter' ? HIGHLIGHTER_WIDTH : PEN_WIDTH;
  const widthValue = widthTool === 'highlighter' ? highlighterWidth : penWidth;

  const colorSwatches = tool === 'highlighter'
    ? [{ id: 'hl', label: 'HL', value: highlighterColor }]
    : NOTEBOOK_PEN_COLORS;

  return (
    <div className={`ink-canvas ${variant === 'fixed' ? 'ink-canvas-fixed' : 'ink-canvas-scrollable'}`}>
      <div className="ink-toolbar">
        {TOOL_GROUPS.map((group, gi) => (
          <div key={gi} className="ink-tool-group">
            {group.map(({ tool: t, icon }) => (
              <button
                key={t}
                type="button"
                className={`tool-btn ${tool === t ? 'active' : ''}`}
                title={t}
                onClick={() => setTool(t)}
              >
                <span aria-hidden>{icon}</span> {t}
              </button>
            ))}
          </div>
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
        {isGrid && (
          <>
            <button
              type="button"
              className="tool-btn"
              disabled={gridCols >= NOTEBOOK_GRID_LIMITS.maxCols}
              title="Add a column of sheets on the right"
              onClick={() => expandGrid(1, 0)}
            >
              + column
            </button>
            <button
              type="button"
              className="tool-btn"
              disabled={gridRows >= NOTEBOOK_GRID_LIMITS.maxRows}
              title="Add a row of sheets at the bottom"
              onClick={() => expandGrid(0, 1)}
            >
              + row
            </button>
            <button type="button" className="tool-btn" title="Zoom out" onClick={() => zoomAt(1 / 1.25)}>−</button>
            <button type="button" className="tool-btn" title="Zoom in" onClick={() => zoomAt(1.25)}>+</button>
            <select
              className="form-select"
              style={{ width: 'auto', padding: '2px 6px', fontSize: 12 }}
              value={zoomSetting}
              title="Zoom"
              onChange={e => { zoomTouched.current = true; setZoomSetting(e.target.value === 'fit' ? 'fit' : Number(e.target.value)); }}
            >
              {zoomSetting !== 'fit' && ![0.5, 0.75, 1, 1.5, 2].includes(zoomSetting) && (
                <option value={zoomSetting}>{Math.round(zoomSetting * 100)}%</option>
              )}
              <option value="fit">Fit width</option>
              <option value={0.5}>50%</option>
              <option value={0.75}>75%</option>
              <option value={1}>100%</option>
              <option value={1.5}>150%</option>
              <option value={2}>200%</option>
            </select>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', alignSelf: 'center' }}>{Math.round(zoom * 100)}%</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', alignSelf: 'center' }}>{gridCols} × {gridRows} sheets</span>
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
        {widthTool && (
          <>
            <div className="sep" />
            <label className="ink-width" title={widthTool === 'highlighter' ? 'Highlighter thickness' : 'Pen thickness'}>
              <span className="ink-width-dot" style={{ width: Math.min(18, widthValue + 2), height: Math.min(18, widthValue + 2), background: activeColor }} />
              <input
                type="range"
                min={widthLimits.min}
                max={widthLimits.max}
                step={widthLimits.step}
                value={widthValue}
                onChange={e => (widthTool === 'highlighter' ? setHighlighterWidth : setPenWidth)(Number(e.target.value))}
              />
              <span className="ink-width-value">{widthValue}px</span>
            </label>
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
      {variant !== 'fixed' ? (
        <div
          className="ink-canvas-scroll"
          ref={scrollRef}
          tabIndex={0}
          onScroll={handleScroll}
          onClick={() => scrollRef.current?.focus()}
          onPointerDown={e => {
            const el = scrollRef.current;
            // The pan tool, or the middle mouse button, drags the sheets around in any direction.
            if (!el || !isGrid || (tool !== 'pan' && e.button !== 1)) return;
            e.preventDefault();
            el.setPointerCapture(e.pointerId);
            panDrag.current = { x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop };
          }}
          onPointerMove={e => {
            const el = scrollRef.current;
            const d = panDrag.current;
            if (!el || !d) return;
            el.scrollLeft = d.left - (e.clientX - d.x);
            el.scrollTop = d.top - (e.clientY - d.y);
          }}
          onPointerUp={() => { panDrag.current = null; }}
          onPointerCancel={() => { panDrag.current = null; }}
        >
          <div className={`ink-canvas-center ${fillsWidth ? 'ink-canvas-center-bleed' : ''} ${isGrid ? 'ink-canvas-center-grid' : ''}`}>{sheet}</div>
        </div>
      ) : (
        <div className="ink-surface" ref={surfaceRef} tabIndex={0}>{sheet}</div>
      )}
    </div>
  );
}
