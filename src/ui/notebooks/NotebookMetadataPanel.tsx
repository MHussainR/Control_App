import type { CourseWithStats, Notebook, NotebookBackground, NotebookPage, NotebookPageSize } from '@shared/types';
import { NOTEBOOK_BG_SIZE_LIMITS } from '@shared/types';
import { BG_DEFAULT_SIZE, NOTEBOOK_BACKGROUNDS, bgSizePx } from './notebookConstants';
import { formatDate } from '../../utils/format';

interface NotebookMetadataPanelProps {
  notebook: Notebook;
  page: NotebookPage;
  courses: CourseWithStats[];
  showTypedNotes: boolean;
  onToggleTypedNotes: () => void;
  onUpdateNotebook: (input: { title?: string; course_id?: string | null }) => void;
  onUpdatePage: (input: {
    title?: string;
    content?: string;
    page_size?: string;
    background?: string;
    canvas_height?: number;
    scroll_offset_y?: number;
    grid_cols?: number;
    grid_rows?: number;
    bg_size?: number;
  }) => void;
  onExport: () => void;
  onOpenSourcePdf?: () => void;
}

export function NotebookMetadataPanel({
  notebook, page, courses, showTypedNotes, onToggleTypedNotes,
  onUpdateNotebook, onUpdatePage, onExport, onOpenSourcePdf,
}: NotebookMetadataPanelProps) {
  const isGrid = (page.grid_cols ?? 0) > 0;
  return (
    <aside className="nb-metadata">
      <h3 className="nb-metadata-heading">Notebook</h3>
      <label className="form-label">Title</label>
      <input
        className="form-input"
        value={notebook.title}
        onChange={e => onUpdateNotebook({ title: e.target.value })}
      />

      {(page.source_document_id || notebook.source_document_id) && onOpenSourcePdf && (
        <div style={{ marginBottom: 8 }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenSourcePdf}>
            Open source PDF
          </button>
          <p className="muted" style={{ fontSize: 11, margin: '4px 0 0' }}>
            Imported from a PDF document.
          </p>
        </div>
      )}

      <label className="form-label">Course</label>
      <select
        className="form-select"
        value={notebook.course_id ?? ''}
        onChange={e => onUpdateNotebook({ course_id: e.target.value || null })}
      >
        <option value="">None</option>
        {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>

      <h3 className="nb-metadata-heading">Page</h3>
      <label className="form-label">Page title</label>
      <input
        className="form-input"
        value={page.title}
        onChange={e => onUpdatePage({ title: e.target.value })}
      />

      {isGrid ? (
        <>
          <label className="form-label">Sheet size</label>
          <div style={{ fontSize: 13 }}>
            {page.page_size === 'landscape' ? 'A4 landscape' : page.page_size === 'letter' ? 'Letter' : 'A4'} · {page.grid_cols} × {page.grid_rows} sheets
          </div>
          <p className="muted" style={{ fontSize: 11, margin: '4px 0 0' }}>
            Use “+ column” and “+ row” in the toolbar to add sheets.
          </p>
        </>
      ) : (
        <>
          <label className="form-label">Export paper size</label>
          <select
            className="form-select"
            value={page.page_size === 'full' ? 'a4' : page.page_size}
            onChange={e => onUpdatePage({ page_size: e.target.value as NotebookPageSize })}
          >
            <option value="a4">A4 portrait</option>
            <option value="letter">Letter portrait</option>
            <option value="landscape">A4 landscape</option>
          </select>
          <p className="muted" style={{ fontSize: 11, margin: '4px 0 0' }}>
            Canvas always fills the editor width. Paper size applies to export.
          </p>
        </>
      )}

      <label className="form-label">Background</label>
      <select
        className="form-select"
        value={page.background}
        onChange={e => onUpdatePage({ background: e.target.value as NotebookBackground })}
      >
        {NOTEBOOK_BACKGROUNDS.map(bg => (
          <option key={bg.id} value={bg.id}>{bg.label}</option>
        ))}
      </select>

      {page.background !== 'blank' && (
        <>
          <label className="form-label">
            {page.background === 'ruled' ? 'Line spacing' : page.background === 'dots' ? 'Dot spacing' : 'Grid size'}
            {' '}({bgSizePx(page.background, page.bg_size)}px)
          </label>
          <input
            type="range"
            min={NOTEBOOK_BG_SIZE_LIMITS.min}
            max={NOTEBOOK_BG_SIZE_LIMITS.max}
            step={1}
            value={bgSizePx(page.background, page.bg_size)}
            onChange={e => onUpdatePage({ bg_size: Number(e.target.value) })}
          />
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={!page.bg_size}
            onClick={() => onUpdatePage({ bg_size: 0 })}
            title={`Default is ${BG_DEFAULT_SIZE[page.background as keyof typeof BG_DEFAULT_SIZE] ?? 28}px`}
          >
            Reset size
          </button>
        </>
      )}

      <div className="nb-metadata-meta">
        {!isGrid && <span>Canvas: {Math.round(page.canvas_height)}px tall</span>}
        <span>Updated {formatDate(page.updated_at)}</span>
      </div>

      <button type="button" className="btn btn-secondary btn-sm" style={{ width: '100%', marginTop: 12 }} onClick={onToggleTypedNotes}>
        {showTypedNotes ? 'Hide typed notes' : 'Typed notes'}
      </button>

      {showTypedNotes && (
        <textarea
          className="form-textarea nb-typed-notes"
          value={page.content}
          onChange={e => onUpdatePage({ content: e.target.value })}
          placeholder="Optional Markdown / equations…"
        />
      )}

      <div className="nb-metadata-actions">
        <button type="button" className="btn btn-secondary btn-sm" style={{ width: '100%' }} onClick={onExport}>Export</button>
      </div>
    </aside>
  );
}
