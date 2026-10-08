import { useEffect, useState } from 'react';
import type { CourseWithStats, DocumentWithCourse, Tag } from '@shared/types';
import { useNavigate } from 'react-router-dom';
import { formatDate, formatFileSize, getFileIcon } from '../../utils/format';
import { openDocument } from '../../utils/openDocument';

const EXTENSIONS = ['.pdf', '.md', '.txt', '.py', '.m', '.ipynb', '.tex', '.csv', '.png', '.jpg', '.rnote'];

export function DocumentsPage() {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<DocumentWithCourse[]>([]);
  const [courses, setCourses] = useState<CourseWithStats[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [courseFilter, setCourseFilter] = useState('');
  const [extFilter, setExtFilter] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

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

  useEffect(() => { load(); }, [courseFilter, extFilter, tagFilter, search]);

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
              {d.is_missing && <span className="badge badge-missing" style={{ marginTop: 4 }}>Unavailable</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
