import { useCallback, useEffect, useRef, useState } from 'react';
import type { Annotation, AnnotationType, PageStroke, ReaderTool, StrokePoint } from '@shared/types';
import { wrapAnnotationData } from '@shared/types';
import { hitTestAnnotation, renderAnnotationSvg } from '../reader/annotationRender';

interface HandwritingPadProps {
  pageId?: string;
  noteId?: string;
  initialStrokes?: PageStroke[];
  pageSize?: string;
  background?: string;
  onStrokesChange?: (strokes: PageStroke[]) => void;
}

type InkTool = ReaderTool | 'line' | 'rect' | 'text';

const SIZES: Record<string, { w: number; h: number }> = {
  a4: { w: 794, h: 1123 },
  letter: { w: 816, h: 1056 },
  landscape: { w: 1123, h: 794 },
};

const TOOLS: InkTool[] = ['pen', 'highlighter', 'line', 'rect', 'text', 'eraser', 'pan'];

export function HandwritingPad({
  pageId, noteId, initialStrokes = [], pageSize = 'a4', background = 'blank', onStrokesChange,
}: HandwritingPadProps) {
  const [strokes, setStrokes] = useState<PageStroke[]>(initialStrokes);
  const [tool, setTool] = useState<InkTool>('pen');
  const [current, setCurrent] = useState<StrokePoint[]>([]);
  const [shape, setShape] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);
  const drawing = useRef(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout>>();
  const { w: W, h: H } = SIZES[pageSize] ?? SIZES.a4;

  useEffect(() => { setStrokes(initialStrokes); }, [pageId, noteId]);

  const persist = useCallback((next: PageStroke[]) => {
    onStrokesChange?.(next);
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      if (pageId) void window.api.notebooks.saveStrokes(pageId, next);
      if (noteId) void window.api.notes.saveStrokes(noteId, next);
    }, 400);
  }, [onStrokesChange, pageId, noteId]);

  const norm = (e: React.PointerEvent<SVGSVGElement>): StrokePoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
      p: e.pressure > 0 ? e.pressure : 0.5,
    };
  };

  const asAnn = (s: PageStroke): Annotation => ({
    ...s,
    document_id: s.page_id,
    page: 1,
  });

  const addStroke = (type: AnnotationType, data: string) => {
    const stroke: PageStroke = {
      id: crypto.randomUUID(),
      page_id: pageId ?? noteId ?? 'local',
      type,
      color: type === 'highlighter' ? '#facc15' : '#2563eb',
      width: type === 'highlighter' ? 18 : 2.5,
      opacity: type === 'highlighter' ? 0.35 : 1,
      data,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const next = [...strokes, stroke];
    setStrokes(next);
    persist(next);
  };

  return (
    <div className={`ink-pad paper-${background}`}>
      <div className="ink-toolbar">
        {TOOLS.map(t => (
          <button key={t} className={`tool-btn ${tool === t ? 'active' : ''}`} onClick={() => setTool(t)}>{t}</button>
        ))}
        <button className="tool-btn" onClick={() => {
          const next = strokes.slice(0, -1);
          setStrokes(next);
          persist(next);
        }}>Undo</button>
      </div>
      <div className="ink-surface">
        <svg
          width={W}
          height={H}
          className={tool === 'pan' ? 'pan-mode' : ''}
          onPointerDown={e => {
            if (tool === 'pan') return;
            e.currentTarget.setPointerCapture(e.pointerId);
            const pt = norm(e);
            if (tool === 'eraser') {
              const hit = [...strokes].reverse().find(s => hitTestAnnotation(asAnn(s), pt.x, pt.y));
              if (hit) {
                const next = strokes.filter(s => s.id !== hit.id);
                setStrokes(next);
                persist(next);
              }
              return;
            }
            if (tool === 'text') {
              const text = window.prompt('Text');
              if (text) addStroke('text', wrapAnnotationData({ x: pt.x, y: pt.y, content: text, fontSize: 16 }));
              return;
            }
            if (tool === 'line' || tool === 'rect') {
              drawing.current = true;
              setShape({ x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y });
              return;
            }
            drawing.current = true;
            setCurrent([pt]);
          }}
          onPointerMove={e => {
            if (!drawing.current) return;
            const pt = norm(e);
            if (shape) {
              setShape({ ...shape, x2: pt.x, y2: pt.y });
              return;
            }
            setCurrent(prev => [...prev, pt]);
          }}
          onPointerUp={e => {
            if (!drawing.current) return;
            drawing.current = false;
            const pt = norm(e);
            if (shape) {
              addStroke(tool === 'rect' ? 'rect' : 'line', wrapAnnotationData({
                x1: shape.x1, y1: shape.y1, x2: pt.x, y2: pt.y,
              }));
              setShape(null);
              return;
            }
            const pts = [...current, pt];
            setCurrent([]);
            if (pts.length < 2) return;
            addStroke(tool === 'highlighter' ? 'highlighter' : 'stroke', wrapAnnotationData({ points: pts }));
          }}
        >
          {strokes.map(s => renderAnnotationSvg(asAnn(s), W, H))}
          {current.length > 1 && (
            <path
              d={current.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x * W} ${p.y * H}`).join(' ')}
              fill="none"
              stroke={tool === 'highlighter' ? '#facc15' : '#2563eb'}
              strokeWidth={tool === 'highlighter' ? 18 : 2.5}
              strokeOpacity={tool === 'highlighter' ? 0.35 : 1}
              strokeLinecap="round"
            />
          )}
          {shape && (
            <line
              x1={shape.x1 * W} y1={shape.y1 * H} x2={shape.x2 * W} y2={shape.y2 * H}
              stroke="#2563eb" strokeWidth={2} strokeDasharray={tool === 'rect' ? '4 4' : undefined}
            />
          )}
        </svg>
      </div>
    </div>
  );
}
