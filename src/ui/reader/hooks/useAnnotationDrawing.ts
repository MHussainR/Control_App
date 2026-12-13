import { useRef, useState } from 'react';
import type { Annotation, ReaderTool, StrokePoint } from '@shared/types';
import { parseAnnotationData, wrapAnnotationData } from '@shared/types';
import { ERASER_RADIUS_PX, SELECT_RADIUS_PX, hitAnnotationsAt } from '../../../utils/annotationHit';

interface DrawingOptions {
  activeId: string | null;
  annotations: Annotation[];
  setAnnotations: React.Dispatch<React.SetStateAction<Annotation[]>>;
  updateAnnotations: (next: Annotation[]) => void;
  pushUndoState: (state: Annotation[]) => void;
  scheduleSave: (anns: Annotation[]) => void;
  annotationsRef: React.MutableRefObject<Annotation[]>;
  tool: ReaderTool;
  effectiveTool: ReaderTool;
  penColor: string;
  penWidth: number;
  highlighterColor: string;
  onTextPrompt: (page: number, pt: StrokePoint) => void;
}

export function useAnnotationDrawing(opts: DrawingOptions) {
  const [currentStroke, setCurrentStroke] = useState<StrokePoint[]>([]);
  const [drawPage, setDrawPage] = useState(1);
  const [shapeStart, setShapeStart] = useState<StrokePoint | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<StrokePoint | null>(null);
  const drawing = useRef(false);
  const moveSnapshot = useRef<Annotation[] | null>(null);
  const erasePushed = useRef(false);

  const normPoint = (e: React.PointerEvent<SVGSVGElement>): StrokePoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pressure = e.pressure > 0 ? e.pressure : 0.5;
    return { x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height, p: pressure };
  };

  const pageAnnotations = (page: number) => opts.annotations.filter(a => a.page === page);

  const eraseAt = (pt: StrokePoint, page: number, rect: DOMRect) => {
    const hits = hitAnnotationsAt(pageAnnotations(page), pt.x, pt.y, rect.width, rect.height, ERASER_RADIUS_PX);
    if (hits.length === 0) return;
    const ids = new Set(hits.map(a => a.id));
    if (!erasePushed.current) {
      opts.pushUndoState(opts.annotationsRef.current);
      erasePushed.current = true;
    }
    opts.setAnnotations(prev => prev.filter(a => !ids.has(a.id)));
  };

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>, page: number) => {
    if (opts.effectiveTool === 'pan') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrawPage(page);
    const pt = normPoint(e);
    const pAnns = pageAnnotations(page);

    if (opts.effectiveTool === 'eraser') {
      // Press and drag to erase everything under the pointer; the whole gesture is one undo step.
      drawing.current = true;
      erasePushed.current = false;
      eraseAt(pt, page, e.currentTarget.getBoundingClientRect());
      return;
    }
    if (opts.effectiveTool === 'select') {
      const rect = e.currentTarget.getBoundingClientRect();
      const hit = hitAnnotationsAt(pAnns, pt.x, pt.y, rect.width, rect.height, SELECT_RADIUS_PX)[0];
      setSelectedId(hit?.id ?? null);
      if (hit) { moveSnapshot.current = opts.annotations.map(a => ({ ...a })); setDragOffset(pt); }
      drawing.current = true;
      return;
    }
    if (opts.effectiveTool === 'text') {
      opts.onTextPrompt(page, pt);
      return;
    }
    if (['line', 'arrow', 'rect', 'ellipse'].includes(opts.effectiveTool)) {
      setShapeStart(pt);
      drawing.current = true;
      return;
    }
    drawing.current = true;
    setCurrentStroke([pt]);
  };

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>, page: number) => {
    if (!drawing.current) return;
    const pt = normPoint(e);
    if (opts.effectiveTool === 'eraser') {
      eraseAt(pt, page, e.currentTarget.getBoundingClientRect());
      return;
    }
    if (opts.effectiveTool === 'select' && selectedId && dragOffset) {
      const dx = pt.x - dragOffset.x, dy = pt.y - dragOffset.y;
      setDragOffset(pt);
      opts.setAnnotations(prev => prev.map(a => {
        if (a.id !== selectedId) return a;
        const data = parseAnnotationData(a.data);
        if (a.type === 'stroke' || a.type === 'highlighter') {
          data.points = (data.points as StrokePoint[]).map(p => ({ x: p.x + dx, y: p.y + dy, p: p.p }));
        } else if (a.type === 'text') {
          data.x = (data.x as number) + dx; data.y = (data.y as number) + dy;
        } else {
          data.x1 = (data.x1 as number) + dx; data.y1 = (data.y1 as number) + dy;
          data.x2 = (data.x2 as number) + dx; data.y2 = (data.y2 as number) + dy;
        }
        return { ...a, data: wrapAnnotationData(data), updated_at: new Date().toISOString() };
      }));
      return;
    }
    if (opts.effectiveTool === 'pen' || opts.effectiveTool === 'highlighter') setCurrentStroke(prev => [...prev, pt]);
  };

  const onPointerUp = (e: React.PointerEvent<SVGSVGElement>, page: number) => {
    if (!drawing.current || !opts.activeId) { drawing.current = false; return; }
    drawing.current = false;
    const pt = normPoint(e);
    if (opts.effectiveTool === 'eraser') {
      if (erasePushed.current) opts.scheduleSave(opts.annotationsRef.current);
      erasePushed.current = false;
      return;
    }
    if (opts.effectiveTool === 'select') {
      if (moveSnapshot.current) { opts.pushUndoState(moveSnapshot.current); moveSnapshot.current = null; }
      opts.scheduleSave(opts.annotationsRef.current);
      setDragOffset(null);
      return;
    }
    if (shapeStart && ['line', 'arrow', 'rect', 'ellipse'].includes(opts.effectiveTool)) {
      opts.updateAnnotations([...opts.annotations, {
        id: crypto.randomUUID(), document_id: opts.activeId, page, type: opts.effectiveTool as Annotation['type'],
        color: opts.penColor, width: opts.penWidth, opacity: 1,
        data: wrapAnnotationData({ x1: shapeStart.x, y1: shapeStart.y, x2: pt.x, y2: pt.y }),
        created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      }]);
      setShapeStart(null);
      return;
    }
    if ((opts.effectiveTool === 'pen' || opts.effectiveTool === 'highlighter') && currentStroke.length > 1) {
      opts.updateAnnotations([...opts.annotations, {
        id: crypto.randomUUID(), document_id: opts.activeId, page,
        type: opts.effectiveTool === 'highlighter' ? 'highlighter' : 'stroke',
        color: opts.effectiveTool === 'highlighter' ? opts.highlighterColor : opts.penColor,
        width: opts.effectiveTool === 'highlighter' ? 20 : opts.penWidth,
        opacity: opts.effectiveTool === 'highlighter' ? 0.35 : 1,
        data: wrapAnnotationData({ points: currentStroke }),
        created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      }]);
    }
    setCurrentStroke([]);
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    opts.updateAnnotations(opts.annotations.filter(a => a.id !== selectedId));
    setSelectedId(null);
  };

  return {
    currentStroke, drawPage, selectedId,
    onPointerDown, onPointerMove, onPointerUp, deleteSelected,
  };
}
