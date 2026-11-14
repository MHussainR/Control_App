import type { CourseWithStats, Notebook, NotebookBackground, NotebookPage, NotebookPageSize } from '@shared/types';
import { NOTEBOOK_BACKGROUNDS } from './notebookConstants';
import { formatDate } from '../../utils/format';

interface NotebookMetadataPanelProps {
  notebook: Notebook;
  page: NotebookPage;
  pages: NotebookPage[];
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
  }) => void;
  onSelectPage: (page: NotebookPage) => void;
  onAddPage: () => void;
  onDeletePage: () => void;
  onExport: () => void;
  onOpenSourcePdf?: () => void;
}

export function NotebookMetadataPanel({
  notebook, page, pages, courses, showTypedNotes, onToggleTypedNotes,
  onUpdateNotebook, onUpdatePage, onSelectPage, onAddPage, onDeletePage, onExport, onOpenSourcePdf,
}: NotebookMetadataPanelProps) {
  return (
    <aside className="nb-metadata">
      <h3 className="nb-metadata-heading">Notebook</h3>
      <label className="form-label">Title</label>
      <input
        className="form-input"
        value={notebook.title}
        onChange={e => onUpdateNotebook({ title: e.target.value })}
      />

      {notebook.source_document_id && onOpenSourcePdf && (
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

      <div className="nb-metadata-meta">
        <span>Canvas: {Math.round(page.canvas_height)}px tall</span>
        <span>Updated {formatDate(page.updated_at)}</span>
      </div>

      <label className="form-label">Pages ({pages.length})</label>
      <div className="nb-page-list">
        {pages.map((p, i) => (
          <button
            key={p.id}
            type="button"
            className={`nb-page-pill ${p.id === page.id ? 'active' : ''}`}
            onClick={() => onSelectPage(p)}
          >
            {i + 1}. {p.title}
          </button>
        ))}
      </div>
      <button type="button" className="btn btn-secondary btn-sm" style={{ width: '100%', marginTop: 6 }} onClick={onAddPage}>
        + Add page
      </button>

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
        <button
          type="button"
          className="btn btn-danger btn-sm"
          style={{ width: '100%' }}
          disabled={pages.length < 2}
          onClick={onDeletePage}
        >
          Delete page
        </button>
      </div>
    </aside>
  );
}
