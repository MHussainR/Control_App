import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';

interface ThumbnailItemProps {
  pdfDoc: PDFDocumentProxy;
  pageNum: number;
  active: boolean;
  onClick: () => void;
}

function ThumbnailItem({ pdfDoc, pageNum, active, onClick }: ThumbnailItemProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '300px' });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    (async () => {
      const page = await pdfDoc.getPage(pageNum);
      if (cancelled || !canvasRef.current) return;
      const rotation = page.rotate ?? 0;
      const viewport = page.getViewport({ scale: 0.2, rotation });
      const canvas = canvasRef.current;
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: canvas.getContext('2d')!, viewport }).promise;
    })();
    return () => { cancelled = true; };
  }, [pdfDoc, pageNum, visible]);

  return (
    <div ref={containerRef} className={`pdf-thumbnail ${active ? 'active' : ''}`} onClick={onClick}>
      {visible ? <canvas ref={canvasRef} /> : <div className="pdf-thumbnail-placeholder" />}
      <div className="pdf-thumbnail-label">{pageNum}</div>
    </div>
  );
}

interface PdfThumbnailSidebarProps {
  pdfDoc: PDFDocumentProxy;
  totalPages: number;
  currentPage: number;
  onPageSelect: (page: number) => void;
}

export function PdfThumbnailSidebar({ pdfDoc, totalPages, currentPage, onPageSelect }: PdfThumbnailSidebarProps) {
  return (
    <div className="pdf-sidebar">
      {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
        <ThumbnailItem
          key={p}
          pdfDoc={pdfDoc}
          pageNum={p}
          active={p === currentPage}
          onClick={() => onPageSelect(p)}
        />
      ))}
    </div>
  );
}
