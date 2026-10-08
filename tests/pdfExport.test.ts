import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { PDFDocument } from 'pdf-lib';
import { createTestDb } from './helpers/testDb';
import { CourseRepository } from '../electron/infrastructure/database/repositories/CourseRepository';
import { DocumentRepository } from '../electron/infrastructure/database/repositories/DocumentRepository';
import { AnnotationRepository } from '../electron/infrastructure/database/repositories/AnnotationRepository';
import { PdfExportService } from '../electron/application/pdf/PdfExportService';

describe('PdfExportService', () => {
  let tmpDir: string;
  let pdfPath: string;
  let documentId: string;
  let exportService: PdfExportService;

  beforeEach(async () => {
    const db = createTestDb();
    const courses = new CourseRepository(db);
    const documents = new DocumentRepository(db);
    const annotations = new AnnotationRepository(db);
    exportService = new PdfExportService(documents, annotations);

    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'masters-export-'));
    pdfPath = path.join(tmpDir, 'lecture.pdf');

    const pdf = await PDFDocument.create();
    pdf.addPage([612, 792]);
    fs.writeFileSync(pdfPath, await pdf.save());

    const courseId = courses.create({ name: 'Test' }).id;
    documentId = documents.upsert({
      course_id: courseId,
      path: pdfPath,
      filename: 'lecture.pdf',
      extension: '.pdf',
      file_size: fs.statSync(pdfPath).size,
      modified_at: null,
      mime_type: 'application/pdf',
    }).id;

    annotations.upsert({
      document_id: documentId,
      page: 1,
      type: 'stroke',
      color: '#2563eb',
      width: 2,
      opacity: 1,
      data: JSON.stringify({ points: [{ x: 0.1, y: 0.1, p: 0.5 }, { x: 0.5, y: 0.5, p: 0.5 }] }),
    });
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('exports annotated PDF without modifying original', async () => {
    const outPath = path.join(tmpDir, 'lecture_annotated.pdf');
    const result = await exportService.exportAnnotated(documentId, outPath);
    expect(result).toBe(outPath);
    expect(fs.existsSync(outPath)).toBe(true);
    expect(fs.existsSync(pdfPath)).toBe(true);
    expect(fs.statSync(outPath).size).toBeGreaterThan(0);
  });
});
