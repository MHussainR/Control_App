import type { NotebookBackground, NotebookPageSize } from '@shared/types';
import { parseAnnotationData } from '@shared/types';
import type { PageStroke } from '@shared/types';

export const PAGE_WIDTH: Record<Exclude<NotebookPageSize, 'full'>, number> = {
  a4: 794,
  letter: 816,
  landscape: 1123,
};

export const PAGE_CHUNK_HEIGHT: Record<NotebookPageSize, number> = {
  a4: 1123,
  letter: 1056,
  landscape: 794,
  full: 1123,
};

export const NOTEBOOK_PEN_COLORS = [
  { id: 'blue', label: 'Blue', value: '#2563eb' },
  { id: 'red', label: 'Red', value: '#dc2626' },
  { id: 'green', label: 'Green', value: '#16a34a' },
  { id: 'black', label: 'Black', value: '#111827' },
] as const;

export const DEFAULT_PEN_COLOR = NOTEBOOK_PEN_COLORS[0].value;
export const DEFAULT_HIGHLIGHTER_COLOR = '#facc15';

export const DEFAULT_CANVAS_CHUNKS = 3;
export const GROW_THRESHOLD = 0.88;
export const SCROLL_GROW_MARGIN = 180;

export const NOTEBOOK_BACKGROUNDS: { id: NotebookBackground; label: string }[] = [
  { id: 'blank', label: 'Blank' },
  { id: 'ruled', label: 'Ruled' },
  { id: 'grid', label: 'Grid' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'dots', label: 'Dots' },
  { id: 'cornell', label: 'Cornell' },
];

/** Default spacing (px) of each background's rules / grid / dots. */
export const BG_DEFAULT_SIZE: Record<NotebookBackground, number> = {
  blank: 28,
  ruled: 28,
  grid: 24,
  engineering: 20,
  dots: 20,
  cornell: 28,
};

export function bgSizePx(background: NotebookBackground | string, custom?: number): number {
  if (custom && custom > 0) return custom;
  return BG_DEFAULT_SIZE[background as NotebookBackground] ?? 28;
}

export function defaultCanvasHeight(pageSize: NotebookPageSize | string): number {
  const size = (pageSize in PAGE_CHUNK_HEIGHT ? pageSize : 'a4') as NotebookPageSize;
  return PAGE_CHUNK_HEIGHT[size] * DEFAULT_CANVAS_CHUNKS;
}

/** Pixel size of one sheet of a gridded page ('full' falls back to A4). */
export function sheetSize(pageSize: NotebookPageSize | string): { w: number; h: number } {
  const size = (pageSize in PAGE_WIDTH ? pageSize : 'a4') as Exclude<NotebookPageSize, 'full'>;
  return { w: PAGE_WIDTH[size], h: PAGE_CHUNK_HEIGHT[size] };
}

export function pageWidth(pageSize: NotebookPageSize | string, containerWidth?: number): number {
  if (pageSize === 'full') return Math.max(320, containerWidth ?? PAGE_WIDTH.a4);
  const size = (pageSize in PAGE_WIDTH ? pageSize : 'a4') as Exclude<NotebookPageSize, 'full'>;
  return PAGE_WIDTH[size];
}

export function chunkHeight(pageSize: NotebookPageSize | string): number {
  const size = (pageSize in PAGE_CHUNK_HEIGHT ? pageSize : 'a4') as NotebookPageSize;
  return PAGE_CHUNK_HEIGHT[size];
}

export function maxStrokeY(strokes: PageStroke[]): number {
  let max = 0;
  for (const stroke of strokes) {
    try {
      const data = parseAnnotationData(stroke.data);
      const points = data.points as { x: number; y: number }[] | undefined;
      if (points) {
        for (const p of points) max = Math.max(max, p.y);
      }
      if (typeof data.y === 'number') max = Math.max(max, data.y);
      if (typeof data.h === 'number' && typeof data.y === 'number') max = Math.max(max, (data.y as number) + (data.h as number));
      if (typeof data.y1 === 'number') max = Math.max(max, data.y1, data.y2 as number);
      if (typeof data.y2 === 'number') max = Math.max(max, data.y2);
    } catch {
      // ignore malformed stroke data
    }
  }
  return max;
}
