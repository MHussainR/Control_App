import { describe, expect, it } from 'vitest';
import { layoutPdfPages } from '../src/utils/pdfNotebookLayout';

describe('layoutPdfPages', () => {
  it('stacks pages with normalized heights that sum to 1', () => {
    const { layouts, totalHeightPx } = layoutPdfPages([1000, 1500, 500]);
    expect(totalHeightPx).toBe(3000);
    expect(layouts).toHaveLength(3);
    expect(layouts[0]).toMatchObject({ pageNum: 1, yNorm: 0, hNorm: 1000 / 3000, heightPx: 1000 });
    expect(layouts[1]).toMatchObject({ pageNum: 2, yNorm: 1000 / 3000, hNorm: 0.5, heightPx: 1500 });
    expect(layouts[2]).toMatchObject({ pageNum: 3, yNorm: 2500 / 3000, hNorm: 500 / 3000, heightPx: 500 });
    const sum = layouts.reduce((acc, layout) => acc + layout.hNorm, 0);
    expect(sum).toBeCloseTo(1);
  });

  it('returns empty layout for no pages', () => {
    expect(layoutPdfPages([])).toEqual({ layouts: [], totalHeightPx: 0 });
  });
});
