import { useEffect, useState } from 'react';
import type { CourseWithStats, DocumentWithCourse, Tag } from '@shared/types';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { formatDate, formatFileSize, getFileIcon } from '../../utils/format';
import { openDocument } from '../../utils/openDocument';
import { importDocumentPdfToCourseNotebook, type PdfImportProgress } from '../../utils/importPdfNotebook';
import { PdfImportModal } from '../components/PdfImportModal';

const EXTENSIONS = ['.pdf', '.md', '.txt', '.py', '.m', '.ipynb', '.tex', '.csv', '.png', '.jpg', '.rnote'];

export function DocumentsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [documents, setDocuments] = useState<DocumentWithCourse[]>([]);
  const [courses, setCourses] = useState<CourseWithStats[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [courseFilter, setCourseFilter] = useState('');
  const [extFilter, setExtFilter] = useState('');
  const [tagFilter, setTagFilter] = useState(searchParams.get('tag') ?? '');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [importProgress, setImportProgress] = useState<PdfImportProgress | null>(null);

  const load = async () => {
    const [docs, crs, tagList] = await Promise.all([
      window.api.documents.list({
        course_id: courseFilter || undefined,
        extension: extFilter || undefined,
        tag_id: tagFilter || undefined,
        search: search || undefined,
      }),
      window.api.courses.list(),
      window.api.tags.list(),
    ]);
    setDocuments(docs);
    setCourses(crs);
    setTags(tagList);
  };

  useEffect(() => {
    const tag = searchParams.get('tag');
    if (tag) setTagFilter(tag);
  }, [searchParams]);

  useEffect(() => { load(); }, [courseFilter, extFilter, tagFilter, search]);

  const openAsNotebook = async (d: DocumentWithCourse) => {
    if (d.is_missing || d.extension?.toLowerCase() !== '.pdf') return;
    try {
      setImportProgress({ phase: 'loading', current: 0, total: 1, message: 'Starting import…' });
      const { notebookId, pageId } = await importDocumentPdfToCourseNotebook(d.id, setImportProgress);
      navigate(`/notebooks/${notebookId}?page=${pageId}`);
    } catch (e) {
      if (e instanceof Error && e.message !== 'Cancelled') {
        alert(e.message);
      }
    } finally {
      setImportProgress(null);
    }
  };

  const openDoc = async (d: DocumentWithCourse) => {
    if (d.is_missing) {
      try { await window.api.documents.locate(d.id); load(); }
      catch { /* cancelled */ }
      return;
    }
    try {
      await openDocument(d.id, navigate);
      load();
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to open');
    }
  };

  return (
    <div className="page">
      {importProgress && <PdfImportModal progress={importProgress} />}
      <div className="page-header">
        <h1 className="page-title">Documents</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className={`btn btn-sm ${viewMode === 'list' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setViewMode('list')}>List</button>
          <button className={`btn btn-sm ${viewMode === 'grid' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setViewMode('grid')}>Grid</button>
        </div>
      </div>

      <div className="filter-bar">
        <input className="form-input" style={{ maxWidth: 240 }} placeholder="Filter by name…" value={search} onChange={e => setSearch(e.target.value)} />
        <select value={courseFilter} onChange={e => setCourseFilter(e.target.value)}>
          <option value="">All courses</option>
          {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={extFilter} onChange={e => setExtFilter(e.target.value)}>
          <option value="">All types</option>
          {EXTENSIONS.map(e => <option key={e} value={e}>{e}</option>)}
        </select>
        <select value={tagFilter} onChange={e => setTagFilter(e.target.value)}>
          <option value="">All tags</option>
          {tags.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </div>

      {documents.length === 0 ? (
        <div className="empty-state">
          <h3>No documents found</h3>
          <p>Register a course directory to index files.</p>
        </div>
      ) : viewMode === 'list' ? (
        <div className="card" style={{ padding: 0 }}>
          {documents.map(d => (
            <div key={d.id} className={`list-item ${d.is_missing ? 'missing' : ''}`} style={{ borderBottom: '1px solid var(--border-subtle)' }} onClick={() => openDoc(d)}>
              <span>{getFileIcon(d.extension)}</span>
              <div style={{ flex: 1 }}>
                <div>{d.filename} {d.is_missing && <span className="badge badge-missing">Unavailable</span>}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{d.course_name}</div>
              </div>
              {d.extension?.toLowerCase() === '.pdf' && !d.is_missing && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  title="Open in course notebook"
                  onClick={e => { e.stopPropagation(); void openAsNotebook(d); }}
                >
                  Notebook
                </button>
              )}
              <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'right' }}>
                <div>{formatFileSize(d.file_size)}</div>
                <div>{formatDate(d.modified_at)}</div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card-grid">
          {documents.map(d => (
            <div key={d.id} className={`card list-item ${d.is_missing ? 'missing' : ''}`} style={{ flexDirection: 'column', alignItems: 'flex-start' }} onClick={() => openDoc(d)}>
              <span style={{ fontSize: 24 }}>{getFileIcon(d.extension)}</span>
              <strong style={{ marginTop: 8, wordBreak: 'break-all' }}>{d.filename}</strong>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{d.course_name}</span>
              {d.extension?.toLowerCase() === '.pdf' && !d.is_missing && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ marginTop: 8 }}
                  onClick={e => { e.stopPropagation(); void openAsNotebook(d); }}
                >
                  Open in course notebook
                </button>
              )}
              {d.is_missing && <span className="badge badge-missing" style={{ marginTop: 4 }}>Unavailable</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
