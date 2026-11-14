import type { ReactNode } from 'react';
import type { Annotation, ImageAnnotationData, ShapeData, StrokeData, TextAnnotationData } from '@shared/types';
import { parseAnnotationData } from '@shared/types';

/** Corrupt annotation data must never take down the whole UI. */
export function renderAnnotationSvg(ann: Annotation, pageW: number, pageH: number, selected = false): ReactNode {
  try {
    return renderAnnotationSvgUnsafe(ann, pageW, pageH, selected);
  } catch {
    return null;
  }
}

function renderAnnotationSvgUnsafe(ann: Annotation, pageW: number, pageH: number, selected = false): ReactNode {
  const opacity = ann.opacity;
  const sw = ann.width;
  const selectedClass = selected ? ' annotation-selected' : '';

  switch (ann.type) {
    case 'stroke':
    case 'highlighter': {
      const data = parseAnnotationData(ann.data) as unknown as StrokeData;
      if (data.points.length < 2) return null;
      const d = data.points.map((p, i) => {
        const x = p.x * pageW;
        const y = p.y * pageH;
        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
      }).join(' ');
      const widths = data.points.map(p => sw * (0.4 + (p.p ?? 0.5) * 1.2));
      const avgWidth = widths.reduce((a, b) => a + b, 0) / widths.length;
      return (
        <path
          key={ann.id}
          className={selectedClass.trim() || undefined}
          d={d}
          fill="none"
          stroke={ann.color}
          strokeWidth={avgWidth}
          strokeOpacity={opacity}
          strokeLinecap="round"
          strokeLinejoin="round"
          data-annotation-id={ann.id}
        />
      );
    }
    case 'line':
    case 'arrow': {
      const data = parseAnnotationData(ann.data) as unknown as ShapeData;
      const x1 = data.x1 * pageW, y1 = data.y1 * pageH;
      const x2 = data.x2 * pageW, y2 = data.y2 * pageH;
      return (
        <g key={ann.id} className={selectedClass.trim() || undefined} data-annotation-id={ann.id}>
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={ann.color} strokeWidth={sw} strokeOpacity={opacity} />
          {ann.type === 'arrow' && (
            <polygon
              points={arrowHead(x1, y1, x2, y2)}
              fill={ann.color}
              fillOpacity={opacity}
            />
          )}
        </g>
      );
    }
    case 'rect': {
      const data = parseAnnotationData(ann.data) as unknown as ShapeData;
      const x = Math.min(data.x1, data.x2) * pageW;
      const y = Math.min(data.y1, data.y2) * pageH;
      const w = Math.abs(data.x2 - data.x1) * pageW;
      const h = Math.abs(data.y2 - data.y1) * pageH;
      return (
        <rect key={ann.id} className={selectedClass.trim() || undefined} x={x} y={y} width={w} height={h}
          fill="none" stroke={ann.color} strokeWidth={sw} strokeOpacity={opacity}
          data-annotation-id={ann.id} />
      );
    }
    case 'ellipse': {
      const data = parseAnnotationData(ann.data) as unknown as ShapeData;
      const cx = ((data.x1 + data.x2) / 2) * pageW;
      const cy = ((data.y1 + data.y2) / 2) * pageH;
      const rx = Math.abs(data.x2 - data.x1) * pageW / 2;
      const ry = Math.abs(data.y2 - data.y1) * pageH / 2;
      return (
        <ellipse key={ann.id} className={selectedClass.trim() || undefined} cx={cx} cy={cy} rx={rx} ry={ry}
          fill="none" stroke={ann.color} strokeWidth={sw} strokeOpacity={opacity}
          data-annotation-id={ann.id} />
      );
    }
    case 'text': {
      const data = parseAnnotationData(ann.data) as unknown as TextAnnotationData;
      return (
        <text key={ann.id} className={selectedClass.trim() || undefined} x={data.x * pageW} y={data.y * pageH}
          fill={ann.color} fontSize={data.fontSize} opacity={opacity}
          data-annotation-id={ann.id}>
          {data.content}
        </text>
      );
    }
    case 'image': {
      const data = parseAnnotationData(ann.data) as unknown as ImageAnnotationData;
      const lockedClass = data.locked ? ' annotation-locked' : '';
      return (
        <image
          key={ann.id}
          className={`${lockedClass}${selectedClass}`.trim() || undefined}
          href={data.src}
          x={data.x * pageW}
          y={data.y * pageH}
          width={data.w * pageW}
          height={data.h * pageH}
          opacity={opacity}
          data-annotation-id={ann.id}
        />
      );
    }
    default:
      return null;
  }
}

function arrowHead(x1: number, y1: number, x2: number, y2: number): string {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const len = 10;
  const a1 = angle + Math.PI * 0.85;
  const a2 = angle - Math.PI * 0.85;
  return `${x2},${y2} ${x2 + len * Math.cos(a1)},${y2 + len * Math.sin(a1)} ${x2 + len * Math.cos(a2)},${y2 + len * Math.sin(a2)}`;
}

export function hitTestAnnotation(ann: Annotation, nx: number, ny: number, threshold = 0.02): boolean {
  try {
    return hitTestAnnotationUnsafe(ann, nx, ny, threshold);
  } catch {
    return false;
  }
}

function hitTestAnnotationUnsafe(ann: Annotation, nx: number, ny: number, threshold: number): boolean {
  if (ann.type === 'stroke' || ann.type === 'highlighter') {
    const data = parseAnnotationData(ann.data) as unknown as StrokeData;
    return data.points.some(p => Math.hypot(p.x - nx, p.y - ny) < threshold);
  }
  if (ann.type === 'text') {
    const data = parseAnnotationData(ann.data) as unknown as TextAnnotationData;
    return Math.hypot(data.x - nx, data.y - ny) < threshold * 2;
  }
  if (ann.type === 'image') {
    const data = parseAnnotationData(ann.data) as unknown as ImageAnnotationData;
    return nx >= data.x && nx <= data.x + data.w && ny >= data.y && ny <= data.y + data.h;
  }
  const data = parseAnnotationData(ann.data) as unknown as ShapeData;
  const minX = Math.min(data.x1, data.x2) - threshold;
  const maxX = Math.max(data.x1, data.x2) + threshold;
  const minY = Math.min(data.y1, data.y2) - threshold;
  const maxY = Math.max(data.y1, data.y2) + threshold;
  return nx >= minX && nx <= maxX && ny >= minY && ny <= maxY;
}
