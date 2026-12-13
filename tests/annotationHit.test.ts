import { describe, expect, it } from 'vitest';
import { wrapAnnotationData } from '../shared/types';
import { ERASER_RADIUS_PX, annotationDistancePx, hitAnnotationsAt } from '../src/utils/annotationHit';

type A = Parameters<typeof annotationDistancePx>[0];
let n = 0;
const ann = (type: A['type'], data: Record<string, unknown>, width = 2.5): A => ({ id: `a${n++}`, type, data: wrapAnnotationData(data), width });
const pen = (pts: [number, number][], width = 2.5) => ann('stroke', { points: pts.map(([x, y]) => ({ x, y, p: 0.5 })) }, width);

describe('annotation hit testing (eraser / select)', () => {
  it('hits the line between sparse points, not only the sample points', () => {
    const s = pen([[0.1, 0.5], [0.9, 0.5]]); // two samples, 800px apart on a 1000px canvas
    expect(hitAnnotationsAt([s], 0.5, 0.5, 1000, 1000, ERASER_RADIUS_PX)).toHaveLength(1);
  });

  it('uses real pixel distance, so a tall canvas does not make the eraser reach far', () => {
    // Canvas 1000 x 75000 px. A stroke 100px below the pointer must NOT be hit.
    const far = pen([[0.5, 100 / 75000], [0.6, 100 / 75000]]);
    expect(hitAnnotationsAt([far], 0.55, 0, 1000, 75000, ERASER_RADIUS_PX)).toHaveLength(0);
    const near = pen([[0.5, 4 / 75000], [0.6, 4 / 75000]]);
    expect(hitAnnotationsAt([near], 0.55, 0, 1000, 75000, ERASER_RADIUS_PX)).toHaveLength(1);
  });

  it('picks the nearest stroke, not the most recently drawn one', () => {
    const exact = pen([[0.2, 0.5], [0.8, 0.5]]);
    const newerButOff = pen([[0.2, 0.505], [0.8, 0.505]]); // 5px away, drawn later
    const hits = hitAnnotationsAt([exact, newerButOff], 0.5, 0.5, 1000, 1000, ERASER_RADIUS_PX);
    expect(hits[0].id).toBe(exact.id);
  });

  it('does not erase a neighbouring stroke that is farther than the eraser radius', () => {
    const a = pen([[0.2, 0.5], [0.8, 0.5]]);
    const b = pen([[0.2, 0.52], [0.8, 0.52]]); // 20px away
    expect(hitAnnotationsAt([a, b], 0.5, 0.5, 1000, 1000, ERASER_RADIUS_PX).map(x => x.id)).toEqual([a.id]);
  });

  it('only hits a rectangle on its outline, not its inside', () => {
    const r = ann('rect', { x1: 0.2, y1: 0.2, x2: 0.8, y2: 0.8 });
    expect(hitAnnotationsAt([r], 0.5, 0.5, 1000, 1000, ERASER_RADIUS_PX)).toHaveLength(0);
    expect(hitAnnotationsAt([r], 0.2, 0.5, 1000, 1000, ERASER_RADIUS_PX)).toHaveLength(1);
  });

  it('hits a diagonal line only near the line, not anywhere in its bounding box', () => {
    const l = ann('line', { x1: 0.1, y1: 0.1, x2: 0.9, y2: 0.9 });
    expect(hitAnnotationsAt([l], 0.8, 0.2, 1000, 1000, ERASER_RADIUS_PX)).toHaveLength(0);
    expect(hitAnnotationsAt([l], 0.5, 0.5, 1000, 1000, ERASER_RADIUS_PX)).toHaveLength(1);
  });

  it('counts half the line width, so a fat highlighter is easy to hit', () => {
    const hl = pen([[0.2, 0.5], [0.8, 0.5]], 24);
    expect(hitAnnotationsAt([hl], 0.5, 0.5 + 18 / 1000, 1000, 1000, ERASER_RADIUS_PX)).toHaveLength(1); // 18px < 12 + 9
    const thin = pen([[0.2, 0.5], [0.8, 0.5]], 2);
    expect(hitAnnotationsAt([thin], 0.5, 0.5 + 18 / 1000, 1000, 1000, ERASER_RADIUS_PX)).toHaveLength(0);
  });

  it('survives malformed data', () => {
    const bad: A = { id: 'x', type: 'stroke', data: 'not json', width: 1 };
    expect(annotationDistancePx(bad, 0.5, 0.5, 100, 100)).toBe(Infinity);
  });
});
