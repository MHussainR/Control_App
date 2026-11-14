import type { PdfNotebookImportPrepareResult } from '@shared/types';
import { wrapAnnotationData } from '@shared/types';
import { pdfjsLib } from '../ui/reader/pdfSetup';
import {
  layoutPdfPages,
  PDF_IMPORT_MAX_PAGES,
  PDF_IMPORT_RENDER_WIDTH,
} from './pdfNotebookLayout';

export interface PdfImportProgress {
  phase: 'loading' | 'rendering' | 'saving' | 'finalizing';
  current: number;
  total: number;
  message: string;
}

type ProgressCallback = (progress: PdfImportProgress) => void;

async function renderPageToBytes(
  pdfPage: Awaited<ReturnType<Awaited<ReturnType<typeof pdfjsLib.getDocument>>['getPage']>>,
): Promise<{ bytes: Uint8Array; heightPx: number; ext: 'webp' | 'png' }> {
  const base = pdfPage.getViewport({ scale: 1 });
  const scale = PDF_IMPORT_RENDER_WIDTH / base.width;
  const rotation = pdfPage.rotate ?? 0;
  const viewport = pdfPage.getViewport({ scale, rotation });
  const canvas = document.createElement('canvas');
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  await pdfPage.render({ canvasContext: ctx, viewport }).promise;

  const webpBlob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', 0.85));
  if (webpBlob) {
    return {
      bytes: new Uint8Array(await webpBlob.arrayBuffer()),
      heightPx: canvas.height,
      ext: 'webp',
    };
  }

  const pngBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('Failed to encode page image'))), 'image/png');
  });
  return {
    bytes: new Uint8Array(await pngBlob.arrayBuffer()),
    heightPx: canvas.height,
    ext: 'png',
  };
}

export async function importPdfBytesToNotebook(
  pdfBytes: Uint8Array,
  prepare: () => Promise<PdfNotebookImportPrepareResult>,
  onProgress?: ProgressCallback,
): Promise<string> {
  onProgress?.({ phase: 'loading', current: 0, total: 1, message: 'Loading PDF…' });
  const pdf = await pdfjsLib.getDocument({ data: pdfBytes }).promise;
  const totalPages = pdf.numPages;
  if (totalPages > PDF_IMPORT_MAX_PAGES) {
    throw new Error(`PDF has ${totalPages} pages. Maximum supported is ${PDF_IMPORT_MAX_PAGES}.`);
  }
  if (totalPages === 0) {
    throw new Error('PDF has no pages.');
  }

  const prepared = await prepare();
  const pageHeightsPx: number[] = [];
  const assetUrls: string[] = [];

  try {
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      onProgress?.({
        phase: 'rendering',
        current: pageNum,
        total: pdf.numPages,
        message: `Rendering page ${pageNum} of ${pdf.numPages}…`,
      });
      const pdfPage = await pdf.getPage(pageNum);
      const rendered = await renderPageToBytes(pdfPage);
      pageHeightsPx.push(rendered.heightPx);

      onProgress?.({
        phase: 'saving',
        current: pageNum,
        total: pdf.numPages,
        message: `Saving page ${pageNum} of ${pdf.numPages}…`,
      });
      const url = await window.api.notebooks.saveImportAsset(
        prepared.notebookId,
        pageNum,
        rendered.bytes,
        rendered.ext,
      );
      assetUrls.push(url);
    }

    const { layouts, totalHeightPx } = layoutPdfPages(pageHeightsPx);
    const strokes = layouts.map((layout, index) => ({
      id: crypto.randomUUID(),
      page_id: prepared.pageId,
      type: 'image' as const,
      color: '#000000',
      width: 1,
      opacity: 1,
      data: wrapAnnotationData({
        x: 0,
        y: layout.yNorm,
        w: 1,
        h: layout.hNorm,
        src: assetUrls[index],
        locked: true,
      }),
    }));

    onProgress?.({
      phase: 'finalizing',
      current: pdf.numPages,
      total: pdf.numPages,
      message: 'Finalizing notebook…',
    });

    await window.api.notebooks.finalizePdfImport({
      notebookId: prepared.notebookId,
      pageId: prepared.pageId,
      canvasHeight: Math.max(1, Math.ceil(totalHeightPx)),
      strokes,
    });

    return prepared.notebookId;
  } catch (err) {
    await window.api.notebooks.cancelPdfImport(prepared.notebookId).catch(() => {});
    throw err;
  }
}

export async function importDocumentPdfToNotebook(
  documentId: string,
  onProgress?: ProgressCallback,
): Promise<string> {
  const bytes = await window.api.pdf.load(documentId);
  return importPdfBytesToNotebook(
    bytes,
    () => window.api.notebooks.preparePdfImport(documentId),
    onProgress,
  );
}

export async function importFilePdfToNotebook(onProgress?: ProgressCallback): Promise<string> {
  const { filePath, ...prepareResult } = await window.api.notebooks.preparePdfImportFromFile();
  const bytes = await window.api.pdf.loadFile(filePath);
  return importPdfBytesToNotebook(
    bytes,
    async () => prepareResult,
    onProgress,
  );
}
