import type { Annotation, PageStroke, StrokePoint } from '@shared/types';
import { parseAnnotationData, wrapAnnotationData } from '@shared/types';
import { hitTestAnnotation } from '../reader/annotationRender';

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

export function hitStrokeAt(strokes: PageStroke[], x: number, y: number): PageStroke | null {
  return [...strokes].reverse().find(s => !isLockedStroke(s) && hitTestAnnotation(asInkAnnotation(s), x, y)) ?? null;
}
