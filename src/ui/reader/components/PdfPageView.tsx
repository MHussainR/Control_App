import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import type { Annotation, ReaderTool, StrokePoint } from '@shared/types';
import { renderAnnotationSvg } from '../annotationRender';

interface PdfPageViewProps {
  pdfDoc: PDFDocumentProxy;
  pageNum: number;
  zoom: number;
  annotations: Annotation[];
  tool: ReaderTool;
  penColor: string;
  penWidth: number;
  highlighterColor: string;
  currentStroke: StrokePoint[];
  selectedId: string | null;
  lazy?: boolean;
  onMount?: (pageNum: number, el: HTMLDivElement | null) => void;
  onPageRendered?: (pageNum: number, size: { w: number; h: number }, rotation: number) => void;
  onPointerDown: (e: React.PointerEvent<SVGSVGElement>, pageNum: number) => void;
  onPointerMove: (e: React.PointerEvent<SVGSVGElement>, pageNum: number) => void;
  onPointerUp: (e: React.PointerEvent<SVGSVGElement>, pageNum: number) => void;
}

export function PdfPageView({
  pdfDoc,
  pageNum,
  zoom,
  annotations,
  tool,
  penColor,
  penWidth,
  highlighterColor,
  currentStroke,
  selectedId,
  lazy = false,
  onMount,
  onPageRendered,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}: PdfPageViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [pageSize, setPageSize] = useState({ w: 0, h: 0 });
  const [visible, setVisible] = useState(!lazy);
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    if (!lazy) return;
    const el = wrapRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '400px' });
    obs.observe(el);
    return () => obs.disconnect();
  }, [lazy]);

  useEffect(() => {
    if (!visible || !canvasRef.current) return;
    let cancelled = false;

    (async () => {
      const page = await pdfDoc.getPage(pageNum);
      if (cancelled) return;
      const rot = page.rotate ?? 0;
      setRotation(rot);
      const dpr = window.devicePixelRatio || 1;
      const viewport = page.getViewport({ scale: zoom * dpr, rotation: rot });
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext('2d')!;
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const cssW = viewport.width / dpr;
      const cssH = viewport.height / dpr;
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      setPageSize({ w: cssW, h: cssH });
      onPageRendered?.(pageNum, { w: cssW, h: cssH }, rot);
      await page.render({ canvasContext: ctx, viewport }).promise;
    })();

    return () => { cancelled = true; };
  }, [pdfDoc, pageNum, zoom, visible, onPageRendered]);

  const strokeWidth = (p: number) => penWidth * (0.4 + p * 1.2);
  const pageAnnotations = annotations.filter(a => a.page === pageNum);
  const isDrawingPage = currentStroke.length > 0;

  return (
    <div
      ref={el => {
        wrapRef.current = el;
        onMount?.(pageNum, el);
      }}
      className="pdf-page-wrap"
      data-page={pageNum}
      style={{ width: pageSize.w || undefined, height: pageSize.h || undefined, minHeight: pageSize.h || 200 }}
    >
      {visible ? (
        <>
          <canvas ref={canvasRef} />
          <svg
            className="pdf-annotation-layer"
            width={pageSize.w}
            height={pageSize.h}
            onPointerDown={e => onPointerDown(e, pageNum)}
            onPointerMove={e => onPointerMove(e, pageNum)}
            onPointerUp={e => onPointerUp(e, pageNum)}
          >
            {pageAnnotations.map(a => renderAnnotationSvg(a, pageSize.w, pageSize.h, selectedId === a.id))}
            {isDrawingPage && currentStroke.length > 1 && (
              <path
                d={currentStroke.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x * pageSize.w} ${p.y * pageSize.h}`).join(' ')}
                fill="none"
                stroke={tool === 'highlighter' ? highlighterColor : penColor}
                strokeWidth={tool === 'highlighter' ? 20 : strokeWidth(currentStroke[currentStroke.length - 1]?.p ?? 0.5)}
                strokeOpacity={tool === 'highlighter' ? 0.35 : 1}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </svg>
        </>
      ) : (
        <div className="pdf-page-placeholder" style={{ width: '100%', height: 200 }} />
      )}
      {rotation !== 0 && visible && (
        <span className="pdf-page-rotation-badge">{rotation}°</span>
      )}
    </div>
  );
}
