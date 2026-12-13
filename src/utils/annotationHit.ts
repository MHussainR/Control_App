import type { Annotation, StrokePoint } from '@shared/types';
import { parseAnnotationData } from '@shared/types';

/** Radius of the eraser / click-to-select reach, in on-screen pixels. */
export const ERASER_RADIUS_PX = 9;
export const SELECT_RADIUS_PX = 7;

type HitTarget = Pick<Annotation, 'id' | 'type' | 'data' | 'width'>;

function distToSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function distToBox(px: number, py: number, left: number, top: number, right: number, bottom: number): number {
  const dx = Math.max(left - px, 0, px - right);
  const dy = Math.max(top - py, 0, py - bottom);
  return Math.hypot(dx, dy);
}

/**
 * Distance in pixels from a point to what an annotation actually draws, minus half its line
 * width (so fat highlighter strokes are easier to hit). `nx`/`ny` are normalised to the canvas;
 * `w`/`h` are the canvas size in the same pixels the distance is measured in.
 * Freehand strokes are measured against their line segments, not just their sample points, and
 * rectangles/ellipses against their outline rather than their whole bounding box.
 */
export function annotationDistancePx(ann: HitTarget, nx: number, ny: number, w: number, h: number): number {
  try {
    const px = nx * w;
    const py = ny * h;
    const data = parseAnnotationData(ann.data) as Record<string, unknown>;
    const half = Math.max(0, (ann.width ?? 0) / 2);

    if (ann.type === 'stroke' || ann.type === 'highlighter') {
      const pts = data.points as StrokePoint[];
      if (!pts?.length) return Infinity;
      if (pts.length === 1) return Math.max(0, Math.hypot(pts[0].x * w - px, pts[0].y * h - py) - half);
      let best = Infinity;
      for (let i = 1; i < pts.length; i++) {
        best = Math.min(best, distToSegment(px, py, pts[i - 1].x * w, pts[i - 1].y * h, pts[i].x * w, pts[i].y * h));
      }
      return Math.max(0, best - half);
    }

    if (ann.type === 'text') {
      const fs = Number(data.fontSize ?? 16);
      const x = Number(data.x) * w;
      const y = Number(data.y) * h;
      const text = String(data.content ?? '');
      return distToBox(px, py, x, y - fs, x + Math.max(1, text.length) * fs * 0.55, y + fs * 0.25);
    }

    if (ann.type === 'image') {
      const x = Number(data.x) * w;
      const y = Number(data.y) * h;
      return distToBox(px, py, x, y, x + Number(data.w) * w, y + Number(data.h) * h);
    }

    const x1 = Number(data.x1) * w;
    const y1 = Number(data.y1) * h;
    const x2 = Number(data.x2) * w;
    const y2 = Number(data.y2) * h;
    if ([x1, y1, x2, y2].some(Number.isNaN)) return Infinity;

    if (ann.type === 'line' || ann.type === 'arrow') {
      return Math.max(0, distToSegment(px, py, x1, y1, x2, y2) - half);
    }
    if (ann.type === 'rect') {
      const l = Math.min(x1, x2);
      const r = Math.max(x1, x2);
      const t = Math.min(y1, y2);
      const b = Math.max(y1, y2);
      const edges = Math.min(
        distToSegment(px, py, l, t, r, t),
        distToSegment(px, py, r, t, r, b),
        distToSegment(px, py, r, b, l, b),
        distToSegment(px, py, l, b, l, t),
      );
      return Math.max(0, edges - half);
    }
    if (ann.type === 'ellipse') {
      const cx = (x1 + x2) / 2;
      const cy = (y1 + y2) / 2;
      const rx = Math.max(1, Math.abs(x2 - x1) / 2);
      const ry = Math.max(1, Math.abs(y2 - y1) / 2);
      const radial = Math.hypot((px - cx) / rx, (py - cy) / ry);
      return Math.max(0, Math.abs(radial - 1) * Math.min(rx, ry) - half);
    }
  } catch {
    // malformed annotation data never hits
  }
  return Infinity;
}

/** Every annotation within `radiusPx` of the point, nearest first. */
export function hitAnnotationsAt<T extends HitTarget>(
  anns: T[],
  nx: number,
  ny: number,
  w: number,
  h: number,
  radiusPx: number,
): T[] {
  return anns
    .map(a => ({ a, d: annotationDistancePx(a, nx, ny, w, h) }))
    .filter(x => x.d <= radiusPx)
    .sort((p, q) => p.d - q.d)
    .map(x => x.a);
}
