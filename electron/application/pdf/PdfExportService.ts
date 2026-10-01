import fs from 'fs';
import path from 'path';
import { PDFDocument, rgb } from 'pdf-lib';
import type { AnnotationRepository } from '../../infrastructure/database/repositories/AnnotationRepository.js';
import type { DocumentRepository } from '../../infrastructure/database/repositories/DocumentRepository.js';
import type { Annotation, StrokeData, ShapeData, TextAnnotationData } from '../../../shared/types.js';

export class PdfExportService {
  constructor(
    private documents: DocumentRepository,
    private annotations: AnnotationRepository,
  ) {}

  async exportAnnotated(documentId: string, outputPath?: string): Promise<string> {
    const doc = this.documents.getById(documentId);
    if (!doc) throw new Error('Document not found');
    if (!fs.existsSync(doc.path)) throw new Error('Source PDF not found');

    const pdfBytes = fs.readFileSync(doc.path);
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const pages = pdfDoc.getPages();
    const annotationList = this.annotations.listByDocument(documentId);

    for (const ann of annotationList) {
      const pageIndex = ann.page - 1;
      if (pageIndex < 0 || pageIndex >= pages.length) continue;
      const page = pages[pageIndex];
      const { width, height } = page.getSize();
      this.drawAnnotation(page, ann, width, height);
    }

    const outBytes = await pdfDoc.save();
    const base = path.basename(doc.path, '.pdf');
    const dir = path.dirname(doc.path);
    const finalPath = outputPath ?? path.join(dir, `${base}_annotated.pdf`);
    fs.writeFileSync(finalPath, outBytes);
    return finalPath;
  }

  private drawAnnotation(page: ReturnType<PDFDocument['getPages']>[0], ann: Annotation, pageW: number, pageH: number): void {
    const color = this.parseColor(ann.color);
    const opacity = ann.opacity;

    switch (ann.type) {
      case 'stroke':
      case 'highlighter': {
        const data = JSON.parse(ann.data) as StrokeData;
        if (data.points.length < 2) return;
        for (let i = 1; i < data.points.length; i++) {
          const p0 = data.points[i - 1];
          const p1 = data.points[i];
          page.drawLine({
            start: { x: p0.x * pageW, y: pageH - p0.y * pageH },
            end: { x: p1.x * pageW, y: pageH - p1.y * pageH },
            thickness: ann.width,
            color,
            opacity,
          });
        }
        break;
      }
      case 'line':
      case 'arrow': {
        const data = JSON.parse(ann.data) as ShapeData;
        page.drawLine({
          start: { x: data.x1 * pageW, y: pageH - data.y1 * pageH },
          end: { x: data.x2 * pageW, y: pageH - data.y2 * pageH },
          thickness: ann.width,
          color,
          opacity,
        });
        break;
      }
      case 'rect': {
        const data = JSON.parse(ann.data) as ShapeData;
        const x = Math.min(data.x1, data.x2) * pageW;
        const y = pageH - Math.max(data.y1, data.y2) * pageH;
        const w = Math.abs(data.x2 - data.x1) * pageW;
        const h = Math.abs(data.y2 - data.y1) * pageH;
        page.drawRectangle({ x, y, width: w, height: h, borderColor: color, borderWidth: ann.width, opacity });
        break;
      }
      case 'ellipse': {
        const data = JSON.parse(ann.data) as ShapeData;
        const cx = ((data.x1 + data.x2) / 2) * pageW;
        const cy = pageH - ((data.y1 + data.y2) / 2) * pageH;
        const rx = Math.abs(data.x2 - data.x1) * pageW / 2;
        const ry = Math.abs(data.y2 - data.y1) * pageH / 2;
        page.drawEllipse({ x: cx - rx, y: cy - ry, xScale: rx, yScale: ry, borderColor: color, borderWidth: ann.width, opacity });
        break;
      }
      case 'text': {
        const data = JSON.parse(ann.data) as TextAnnotationData;
        page.drawText(data.content, {
          x: data.x * pageW,
          y: pageH - data.y * pageH,
          size: data.fontSize,
          color,
          opacity,
        });
        break;
      }
    }
  }

  private parseColor(hex: string) {
    const h = hex.replace('#', '');
    const r = parseInt(h.substring(0, 2), 16) / 255;
    const g = parseInt(h.substring(2, 4), 16) / 255;
    const b = parseInt(h.substring(4, 6), 16) / 255;
    return rgb(r, g, b);
  }
}
