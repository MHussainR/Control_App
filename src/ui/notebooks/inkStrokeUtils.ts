import type { Annotation, PageStroke, StrokePoint } from '@shared/types';
import { parseAnnotationData, wrapAnnotationData } from '@shared/types';
import { SELECT_RADIUS_PX, hitAnnotationsAt } from '../../utils/annotationHit';

export interface NormRect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export function normRect(x1: number, y1: number, x2: number, y2: number): NormRect {
  return {
    x1: Math.min(x1, x2),
    y1: Math.min(y1, y2),
    x2: Math.max(x1, x2),
    y2: Math.max(y1, y2),
  };
}

export function rectsIntersect(a: NormRect, b: NormRect): boolean {
  return a.x1 <= b.x2 && a.x2 >= b.x1 && a.y1 <= b.y2 && a.y2 >= b.y1;
}

export function strokeBounds(stroke: PageStroke): NormRect | null {
  try {
    const data = parseAnnotationData(stroke.data);
    const points = data.points as StrokePoint[] | undefined;
    if (points?.length) {
      const xs = points.map(p => p.x);
      const ys = points.map(p => p.y);
      return normRect(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
    }
    if (stroke.type === 'image' && typeof data.x === 'number') {
      return normRect(data.x as number, data.y as number, (data.x as number) + (data.w as number), (data.y as number) + (data.h as number));
    }
    if (typeof data.x1 === 'number') {
      return normRect(data.x1 as number, data.y1 as number, data.x2 as number, data.y2 as number);
    }
    if (typeof data.x === 'number' && stroke.type === 'text') {
      const pad = 0.02;
      return normRect((data.x as number) - pad, (data.y as number) - pad, (data.x as number) + pad, (data.y as number) + pad);
    }
  } catch {
    return null;
  }
  return null;
}

export function strokeInMarquee(stroke: PageStroke, marquee: NormRect): boolean {
  if (isLockedStroke(stroke)) return false;
  const bounds = strokeBounds(stroke);
  return bounds ? rectsIntersect(bounds, marquee) : false;
}

export function translateStroke(stroke: PageStroke, dx: number, dy: number): PageStroke {
  try {
    return translateStrokeUnsafe(stroke, dx, dy);
  } catch {
    return stroke;
  }
}

function translateStrokeUnsafe(stroke: PageStroke, dx: number, dy: number): PageStroke {
  const data = parseAnnotationData(stroke.data);
  if (stroke.type === 'stroke' || stroke.type === 'highlighter') {
    data.points = (data.points as StrokePoint[]).map(p => ({ ...p, x: p.x + dx, y: p.y + dy }));
  } else if (stroke.type === 'image' || stroke.type === 'text') {
    data.x = (data.x as number) + dx;
    data.y = (data.y as number) + dy;
  } else {
    data.x1 = (data.x1 as number) + dx;
    data.y1 = (data.y1 as number) + dy;
    data.x2 = (data.x2 as number) + dx;
    data.y2 = (data.y2 as number) + dy;
  }
  return { ...stroke, data: wrapAnnotationData(data), updated_at: new Date().toISOString() };
}

export function cloneStrokesForPaste(strokes: PageStroke[], pageId: string, offset = 0.02): PageStroke[] {
  const now = new Date().toISOString();
  return strokes.map(s => {
    const moved = translateStroke(s, offset, offset);
    return { ...moved, id: crypto.randomUUID(), page_id: pageId, created_at: now, updated_at: now };
  });
}

export function asInkAnnotation(stroke: PageStroke): Annotation {
  return { ...stroke, document_id: stroke.page_id, page: 1 };
}

export function isLockedStroke(stroke: PageStroke): boolean {
  if (stroke.type !== 'image') return false;
  try {
    const data = parseAnnotationData(stroke.data);
    return data.locked === true;
  } catch {
    return false;
  }
}

/** The unlocked stroke nearest to the point (within `radiusPx`), or null. `w`/`h` are canvas units. */
export function hitStrokeAt(
  strokes: PageStroke[],
  x: number,
  y: number,
  w: number,
  h: number,
  radiusPx = SELECT_RADIUS_PX,
): PageStroke | null {
  return hitAnnotationsAt(strokes.filter(s => !isLockedStroke(s)), x, y, w, h, radiusPx)[0] ?? null;
}

/** All unlocked strokes within `radiusPx` of the point. */
export function hitStrokesAt(
  strokes: PageStroke[],
  x: number,
  y: number,
  w: number,
  h: number,
  radiusPx: number,
): PageStroke[] {
  return hitAnnotationsAt(strokes.filter(s => !isLockedStroke(s)), x, y, w, h, radiusPx);
}

/** Vertical extent of every locked PDF page image, in normalised canvas units. */
export function lockedImageSpans(strokes: PageStroke[]): { top: number; bottom: number }[] {
  const spans: { top: number; bottom: number }[] = [];
  for (const s of strokes) {
    if (!isLockedStroke(s)) continue;
    try {
      const d = parseAnnotationData(s.data);
      if (typeof d.y === 'number' && typeof d.h === 'number') spans.push({ top: d.y, bottom: d.y + d.h });
    } catch {
      // ignore malformed stroke
    }
  }
  return spans;
}

/**
 * Snaps an insertion line (normalised y) so it never cuts through an imported PDF page:
 * inside a page image it moves to that image's nearest edge; near an edge it sticks to it.
 */
export function snapInsertionY(strokes: PageStroke[], yNorm: number, canvasHeightPx: number): number {
  const stick = 24 / canvasHeightPx;
  for (const { top, bottom } of lockedImageSpans(strokes)) {
    if (yNorm > top && yNorm < bottom) return yNorm - top < bottom - yNorm ? top : bottom;
    if (Math.abs(yNorm - top) <= stick) return top;
    if (Math.abs(yNorm - bottom) <= stick) return bottom;
  }
  return yNorm;
}

type CoordMap = (v: number) => number;

/** Re-maps every normalised coordinate of a stroke (x through `fx`, y through `fy`). */
function mapStrokeCoords(stroke: PageStroke, fx: CoordMap, fy: CoordMap): PageStroke {
  try {
    const data = parseAnnotationData(stroke.data);
    if (Array.isArray(data.points)) {
      data.points = (data.points as StrokePoint[]).map(p => ({ ...p, x: fx(p.x), y: fy(p.y) }));
    } else if (stroke.type === 'image' && typeof data.x === 'number' && typeof data.y === 'number'
      && typeof data.w === 'number' && typeof data.h === 'number') {
      const x = fx(data.x);
      const y = fy(data.y);
      data.w = fx(data.x + data.w) - x;
      data.h = fy(data.y + data.h) - y;
      data.x = x;
      data.y = y;
    } else if (typeof data.x === 'number' && typeof data.y === 'number') {
      data.x = fx(data.x);
      data.y = fy(data.y);
    } else if (typeof data.x1 === 'number' && typeof data.y1 === 'number'
      && typeof data.x2 === 'number' && typeof data.y2 === 'number') {
      data.x1 = fx(data.x1);
      data.x2 = fx(data.x2);
      data.y1 = fy(data.y1);
      data.y2 = fy(data.y2);
    } else {
      return stroke;
    }
    return { ...stroke, data: wrapAnnotationData(data), updated_at: new Date().toISOString() };
  } catch {
    return stroke;
  }
}

/**
 * Inserts `extraPx` of blank canvas at `yNorm`. Strokes are stored normalised to the canvas
 * height, so everything is re-mapped to the taller canvas and content below the line moves down.
 */
export function insertSpaceInStrokes(
  strokes: PageStroke[],
  yNorm: number,
  canvasHeightPx: number,
  extraPx: number,
): { strokes: PageStroke[]; canvasHeightPx: number } {
  const newH = canvasHeightPx + extraPx;
  const f = (y: number) => (y <= yNorm ? (y * canvasHeightPx) / newH : (y * canvasHeightPx + extraPx) / newH);
  return { strokes: strokes.map(s => mapStrokeCoords(s, v => v, f)), canvasHeightPx: newH };
}

/**
 * Re-maps strokes after the canvas grew from `old` to `next` pixels. The top-left corner stays
 * anchored, so every stroke keeps its exact pixel position on the sheets.
 */
export function rescaleStrokesForGrowth(
  strokes: PageStroke[],
  old: { w: number; h: number },
  next: { w: number; h: number },
): PageStroke[] {
  if (old.w === next.w && old.h === next.h) return strokes;
  return strokes.map(s => mapStrokeCoords(s, x => (x * old.w) / next.w, y => (y * old.h) / next.h));
}
