import { describe, it, expect } from 'vitest';
import type { PageStroke } from '../shared/types';
import { cloneStrokesForPaste, isLockedStroke, normRect, strokeBounds, strokeInMarquee, translateStroke } from '../src/ui/notebooks/inkStrokeUtils';

describe('inkStrokeUtils', () => {
  const stroke: PageStroke = {
    id: 's1',
    page_id: 'p1',
    type: 'stroke',
    color: '#2563eb',
    width: 2,
    opacity: 1,
    data: JSON.stringify({ v: 1, points: [{ x: 0.1, y: 0.2 }, { x: 0.3, y: 0.4 }] }),
    created_at: 'now',
    updated_at: 'now',
  };

  it('translates strokes', () => {
    const moved = translateStroke(stroke, 0.05, 0.1);
    const data = JSON.parse(moved.data) as { points: { x: number; y: number }[] };
    expect(data.points[0].x).toBeCloseTo(0.15);
    expect(data.points[0].y).toBeCloseTo(0.3);
  });

  it('detects marquee intersection', () => {
    const box = normRect(0, 0, 0.5, 0.5);
    expect(strokeInMarquee(stroke, box)).toBe(true);
    expect(strokeInMarquee(stroke, normRect(0.8, 0.8, 1, 1))).toBe(false);
  });

  it('clones strokes for paste with new ids', () => {
    const clones = cloneStrokesForPaste([stroke], 'p2');
    expect(clones).toHaveLength(1);
    expect(clones[0].id).not.toBe(stroke.id);
    expect(clones[0].page_id).toBe('p2');
  });

  it('computes stroke bounds', () => {
    const bounds = strokeBounds(stroke);
    expect(bounds).toEqual({ x1: 0.1, y1: 0.2, x2: 0.3, y2: 0.4 });
  });

  it('detects locked background images', () => {
    const locked: PageStroke = {
      ...stroke,
      id: 'bg1',
      type: 'image',
      data: JSON.stringify({ v: 1, x: 0, y: 0, w: 1, h: 0.5, src: 'mastersos://asset/n1/page-001.webp', locked: true }),
    };
    expect(isLockedStroke(locked)).toBe(true);
    expect(strokeInMarquee(locked, normRect(0, 0, 1, 1))).toBe(false);
  });
});
