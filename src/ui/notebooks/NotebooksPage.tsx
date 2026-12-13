import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { CourseWithStats, Notebook } from '@shared/types';
import { formatDate, plural } from '../../utils/format';
import { importFilePdfToNotebook, type PdfImportProgress } from '../../utils/importPdfNotebook';
import { Modal } from '../components/Modal';
import { PdfImportModal } from '../components/PdfImportModal';

export function NotebooksPage() {
  const navigate = useNavigate();
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [courses, setCourses] = useState<CourseWithStats[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [importProgress, setImportProgress] = useState<PdfImportProgress | null>(null);
  const [importing, setImporting] = useState(false);

  const load = async () => {
    const [n, c] = await Promise.all([window.api.notebooks.list(), window.api.courses.list()]);
    setNotebooks(n);
    setCourses(c);
  };
  useEffect(() => { void load(); }, []);

  return (
    <div className="page">
      {importProgress && <PdfImportModal progress={importProgress} />}
      <div className="page-header">
        <h1 className="page-title">Notebooks</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className="btn btn-secondary"
            disabled={importing}
            onClick={async () => {
              try {
                setImporting(true);
                setImportProgress({ phase: 'loading', current: 0, total: 1, message: 'Starting import…' });
                const notebookId = await importFilePdfToNotebook(setImportProgress);
                navigate(`/notebooks/${notebookId}`);
              } catch (e) {
                if (e instanceof Error && e.message !== 'Cancelled') {
                  alert(e.message);
                }
              } finally {
                setImporting(false);
                setImportProgress(null);
              }
            }}
          >
            Import PDF
          </button>
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>New Notebook</button>
        </div>
      </div>
      {notebooks.length === 0 ? (
        <div className="empty-state">
          <h3>No notebooks yet</h3>
          <p>Create a lecture notebook with typed pages and handwriting.</p>
        </div>
      ) : (
        <div className="card-grid">
          {notebooks.map(nb => (
            <div key={nb.id} className="card list-item" style={{ flexDirection: 'column', alignItems: 'flex-start' }}
              onClick={() => navigate(`/notebooks/${nb.id}`)}>
              <strong>{nb.title}{nb.is_course_default ? <span className="badge" style={{ marginLeft: 8 }}>Course notebook</span> : null}</strong>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {plural(nb.page_count ?? 0, 'page')} · {nb.course_name ?? 'No course'} · {formatDate(nb.updated_at)}
              </span>
            </div>
          ))}
        </div>
      )}
      {showCreate && (
        <Modal title="New Notebook" onClose={() => setShowCreate(false)}>
          <form onSubmit={async e => {
            e.preventDefault();
            const form = e.target as HTMLFormElement;
            const title = (form.elements.namedItem('title') as HTMLInputElement).value;
            const course_id = (form.elements.namedItem('course') as HTMLSelectElement).value || undefined;
            if (!title.trim()) return;
            const nb = await window.api.notebooks.create({ title, course_id });
            navigate(`/notebooks/${nb.id}`);
          }}>
            <div className="form-group">
              <label className="form-label">Title</label>
              <input className="form-input" name="title" autoFocus placeholder="Lecture Notes" />
            </div>
            <div className="form-group">
              <label className="form-label">Course</label>
              <select className="form-select" name="course">
                <option value="">None</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Create</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
