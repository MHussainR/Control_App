import type { PdfScrollMode, ReaderTool } from '@shared/types';
import { PEN_COLORS, HIGHLIGHTER_COLORS, PEN_WIDTHS } from '../constants';

interface PdfReaderToolbarProps {
  tool: ReaderTool;
  penColor: string;
  penWidth: number;
  highlighterColor: string;
  zoom: number;
  scrollMode: PdfScrollMode;
  showThumbs: boolean;
  showOutline: boolean;
  showInfo: boolean;
  showBookmarks: boolean;
  showNotes: boolean;
  showWorkspace: boolean;
  onSetTool: (t: ReaderTool) => void;
  onSetPenColor: (c: string) => void;
  onSetHighlighterColor: (c: string) => void;
  onSetPenWidth: (w: number) => void;
  onSetZoom: (fn: (z: number) => number) => void;
  onFitZoom: (mode: 'width' | 'page' | 'actual') => void;
  onSetScrollMode: (m: PdfScrollMode) => void;
  onToggleThumbs: () => void;
  onToggleOutline: () => void;
  onToggleInfo: () => void;
  onToggleBookmarks: () => void;
  onToggleNotes: () => void;
  onToggleWorkspace: () => void;
  onAddBookmark: () => void;
  onUndo: () => void;
  onRedo: () => void;
}

const TOOL_ICONS: Record<ReaderTool, string> = {
  pan: '🖱', pen: '✎', highlighter: '🖍', eraser: '⌫', select: '◇',
  text: 'T', line: '─', arrow: '↗', rect: '▭', ellipse: '○',
};

/** Move tools, then drawing tools with the eraser beside them, then shapes, then text. */
const TOOL_GROUPS: ReaderTool[][] = [
  ['select', 'pan'],
  ['pen', 'highlighter', 'eraser'],
  ['line', 'arrow', 'rect', 'ellipse'],
  ['text'],
];

export function PdfReaderToolbar(props: PdfReaderToolbarProps) {
  const { tool, penColor, penWidth, highlighterColor, zoom, scrollMode } = props;
  return (
    <div className="pdf-toolbar">
      {TOOL_GROUPS.map((group, gi) => (
        <span key={gi} style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
          {gi > 0 && <div className="sep" />}
          {group.map(t => (
            <button key={t} className={`tool-btn ${tool === t ? 'active' : ''}`} onClick={() => props.onSetTool(t)} title={t}>
              {TOOL_ICONS[t]}
            </button>
          ))}
        </span>
      ))}
      <div className="sep" />
      {(tool === 'highlighter' ? HIGHLIGHTER_COLORS : PEN_COLORS).map(c => (
        <button key={c} className={`color-swatch ${(tool === 'highlighter' ? highlighterColor : penColor) === c ? 'active' : ''}`}
          style={{ background: c }} onClick={() => tool === 'highlighter' ? props.onSetHighlighterColor(c) : props.onSetPenColor(c)} />
      ))}
      <select value={penWidth} onChange={e => props.onSetPenWidth(Number(e.target.value))} style={{ fontSize: 12 }}>
        {PEN_WIDTHS.map(w => <option key={w} value={w}>{w}px</option>)}
      </select>
      <div className="sep" />
      <button className="tool-btn" onClick={() => props.onSetZoom(z => Math.max(0.25, z - 0.25))}>−</button>
      <span style={{ fontSize: 12, minWidth: 40, textAlign: 'center' }}>{Math.round(zoom * 100)}%</span>
      <button className="tool-btn" onClick={() => props.onSetZoom(z => Math.min(4, z + 0.25))}>+</button>
      <button className="tool-btn" onClick={() => props.onSetZoom(() => 1)}>100%</button>
      <button className="tool-btn" onClick={() => props.onFitZoom('width')} title="Fit width">W</button>
      <button className="tool-btn" onClick={() => props.onFitZoom('page')} title="Fit page">P</button>
      <div className="sep" />
      <button className={`tool-btn ${scrollMode === 'single' ? 'active' : ''}`} onClick={() => props.onSetScrollMode('single')} title="Single page">1</button>
      <button className={`tool-btn ${scrollMode === 'continuous' ? 'active' : ''}`} onClick={() => props.onSetScrollMode('continuous')} title="Continuous scroll">∞</button>
      <div className="sep" />
      <button className={`tool-btn ${props.showThumbs ? 'active' : ''}`} onClick={props.onToggleThumbs}>Pages</button>
      <button className={`tool-btn ${props.showOutline ? 'active' : ''}`} onClick={props.onToggleOutline}>TOC</button>
      <button className={`tool-btn ${props.showInfo ? 'active' : ''}`} onClick={props.onToggleInfo}>Info</button>
      <button className={`tool-btn ${props.showBookmarks ? 'active' : ''}`} onClick={props.onToggleBookmarks}>★</button>
      <button className={`tool-btn ${props.showNotes ? 'active' : ''}`} onClick={props.onToggleNotes}>Notes</button>
      <button className={`tool-btn ${props.showWorkspace ? 'active' : ''}`} onClick={props.onToggleWorkspace}>Workspace</button>
      <button className="tool-btn" onClick={props.onAddBookmark}>+ Bookmark</button>
      <button className="tool-btn" onClick={props.onUndo} title="Undo (Ctrl+Z)">↶</button>
      <button className="tool-btn" onClick={props.onRedo} title="Redo">↷</button>
    </div>
  );
}
