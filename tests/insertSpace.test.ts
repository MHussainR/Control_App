import { describe, expect, it } from 'vitest';
import type { PageStroke } from '../shared/types';
import { parseAnnotationData, wrapAnnotationData } from '../shared/types';
import { insertSpaceInStrokes, snapInsertionY } from '../src/ui/notebooks/inkStrokeUtils';

function stroke(type: PageStroke['type'], data: Record<string, unknown>): PageStroke {
  return { id: crypto.randomUUID(), page_id: 'p', type, color: '#000', width: 1, opacity: 1, data: wrapAnnotationData(data), created_at: '', updated_at: '' };
}
const px = (s: PageStroke, key: string, h: number) => (parseAnnotationData(s.data)[key] as number) * h;

describe('insertSpaceInStrokes', () => {
  it('keeps content above the line fixed and shifts content below by the inserted pixels', () => {
    const above = stroke('text', { x: 0.1, y: 0.2, content: 'a' }); // 200px of 1000
    const below = stroke('text', { x: 0.1, y: 0.6, content: 'b' }); // 600px
    const r = insertSpaceInStrokes([above, below], 0.4, 1000, 500);
    expect(r.canvasHeightPx).toBe(1500);
    expect(px(r.strokes[0], 'y', 1500)).toBeCloseTo(200);
    expect(px(r.strokes[1], 'y', 1500)).toBeCloseTo(1100);
  });

  it('shifts freehand points, lines and image blocks', () => {
    const pen = stroke('stroke', { points: [{ x: 0, y: 0.5, p: 1 }, { x: 0, y: 0.9, p: 1 }] });
    const line = stroke('line', { x1: 0, y1: 0.5, x2: 1, y2: 0.8 });
    const img = stroke('image', { x: 0, y: 0.5, w: 1, h: 0.25, src: 's', locked: true });
    const r = insertSpaceInStrokes([pen, line, img], 0.25, 1000, 1000);
    const pts = parseAnnotationData(r.strokes[0].data).points as { y: number }[];
    expect(pts[0].y * 2000).toBeCloseTo(1500);
    expect(px(r.strokes[1], 'y2', 2000)).toBeCloseTo(1800);
    expect(px(r.strokes[2], 'y', 2000)).toBeCloseTo(1500);
    expect(px(r.strokes[2], 'h', 2000)).toBeCloseTo(250); // image height unchanged in px
  });
});

describe('snapInsertionY', () => {
  const page = (y: number, h: number) => stroke('image', { x: 0, y, w: 1, h, src: 's', locked: true });
  it('never cuts through an imported PDF page', () => {
    const strokes = [page(0, 0.5), page(0.5, 0.5)];
    expect(snapInsertionY(strokes, 0.4, 2000)).toBe(0.5);
    expect(snapInsertionY(strokes, 0.1, 2000)).toBe(0);
    expect(snapInsertionY(strokes, 0.505, 2000)).toBe(0.5);
  });
  it('leaves free canvases untouched', () => {
    expect(snapInsertionY([], 0.33, 2000)).toBe(0.33);
  });
});
