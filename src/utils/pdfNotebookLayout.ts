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
