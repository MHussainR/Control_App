export interface PdfPageLayout {
  pageNum: number;
  yNorm: number;
  hNorm: number;
  heightPx: number;
}

export function layoutPdfPages(pageHeightsPx: number[]): { layouts: PdfPageLayout[]; totalHeightPx: number } {
  const totalHeightPx = pageHeightsPx.reduce((sum, h) => sum + h, 0);
  if (totalHeightPx <= 0) {
    return { layouts: [], totalHeightPx: 0 };
  }

  let yPx = 0;
  const layouts = pageHeightsPx.map((heightPx, index) => {
    const layout: PdfPageLayout = {
      pageNum: index + 1,
      yNorm: yPx / totalHeightPx,
      hNorm: heightPx / totalHeightPx,
      heightPx,
    };
    yPx += heightPx;
    return layout;
  });

  return { layouts, totalHeightPx };
}

export const PDF_IMPORT_MAX_PAGES = 200;
export const PDF_IMPORT_RENDER_WIDTH = 1400;

export interface PdfSheetLayout {
  /** Normalised image rectangle on the whole gridded canvas. */
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PdfSheetGrid {
  cols: number;
  rows: number;
  pageSize: 'a4';
  canvasWidthPx: number;
  canvasHeightPx: number;
  layouts: PdfSheetLayout[];
}

const SHEET_PX = { w: 794, h: 1123 } as const; // A4 portrait
const SHEET_MARGIN_PX = 24;
/** An imported slide occupies at most this fraction of its sheet's height (the rest is for notes). */
export const SLIDE_SHEET_FRACTION = 0.5;

/**
 * Lays an imported PDF out on A4 portrait sheets, one slide per grid row: the slide sits at the
 * top-left of the row's first sheet (scaled to fit the top half), and the remaining sheets in the
 * row are blank space for notes about that slide.
 */
export function layoutPdfOnSheets(pageAspects: number[], cols = 3): PdfSheetGrid {
  const sheet = SHEET_PX;
  const rows = Math.max(1, pageAspects.length);
  const canvasWidthPx = cols * sheet.w;
  const canvasHeightPx = rows * sheet.h;

  const layouts = pageAspects.map((aspect, i) => {
    const maxW = sheet.w - 2 * SHEET_MARGIN_PX;
    const maxH = sheet.h * SLIDE_SHEET_FRACTION;
    const wPx = Math.min(maxW, maxH * aspect);
    const hPx = wPx / aspect;
    const xPx = SHEET_MARGIN_PX;
    const yPx = i * sheet.h + SHEET_MARGIN_PX;
    return { x: xPx / canvasWidthPx, y: yPx / canvasHeightPx, w: wPx / canvasWidthPx, h: hPx / canvasHeightPx };
  });

  return { cols, rows, pageSize: 'a4', canvasWidthPx, canvasHeightPx, layouts };
}
