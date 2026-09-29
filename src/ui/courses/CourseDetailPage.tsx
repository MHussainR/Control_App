import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { CourseWithStats, DocumentWithCourse, TaskWithCourse, IndexProgress } from '@shared/types';
import { CourseFormModal } from './CoursesPage';
import { formatDate, getFileIcon, shortenPath } from '../../utils/format';

export function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<CourseWithStats | null>(null);
  const [documents, setDocuments] = useState<DocumentWithCourse[]>([]);
  const [tasks, setTasks] = useState<TaskWithCourse[]>([]);
  const [showEdit, setShowEdit] = useState(false);
  const [indexing, setIndexing] = useState<IndexProgress | null>(null);

  const load = async () => {
    if (!id) return;
    const [c, docs, allTasks] = await Promise.all([
      window.api.courses.get(id),
      window.api.documents.list({ course_id: id }),
      window.api.tasks.list(),
    ]);
    setCourse(c);
    setDocuments(docs.slice(0, 10));
    setTasks(allTasks.filter(t => t.course_id === id && t.status !== 'completed').slice(0, 5));
  };

  useEffect(() => { load(); }, [id]);

  useEffect(() => {
    return window.api.index.onProgress(p => {
      if (p.course_id === id) {
        setIndexing(p.status === 'running' ? p : null);
        if (p.status === 'completed') load();
      }
    });
  }, [id]);

  if (!course) return <div className="page"><p>Loading…</p></div>;

  const handleDelete = async () => {
    if (!confirm(`Delete "${course.name}"? This will also remove ${course.document_count} document records and ${course.task_count} tasks from the database. Files on disk will not be deleted.`)) return;
    await window.api.courses.delete(course.id);
    navigate('/courses');
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/courses')} style={{ marginBottom: 8 }}>← Back</button>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 12, height: 12, borderRadius: '50%', background: course.color }} />
            {course.name}
          </h1>
          {course.code && <div style={{ color: 'var(--text-secondary)' }}>{course.code} · {course.semester}</div>}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {course.root_directory && (
            <button className="btn btn-secondary" onClick={() => window.api.documents.openDirectory(course.id)}>Open Directory</button>
          )}
          <button className="btn btn-secondary" onClick={async () => { await window.api.courses.rescan(course.id); }}>Rescan</button>
          <button className="btn btn-secondary" onClick={() => setShowEdit(true)}>Edit</button>
          <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
        </div>
      </div>

      {course.root_directory && (
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>
          {course.root_directory}
        </div>
      )}

      {indexing && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div>Indexing…</div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${indexing.total ? (indexing.current / indexing.total) * 100 : 0}%` }} />
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{indexing.current} / {indexing.total}</div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 28, fontWeight: 600 }}>{course.document_count}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Documents</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 28, fontWeight: 600 }}>{course.open_task_count}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Open Tasks</div>
        </div>
      </div>

      <section className="section">
        <h2 className="section-title">Recent Documents</h2>
        {documents.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No documents indexed yet. Register a directory and rescan.</p>
        ) : (
          documents.map(d => (
            <div key={d.id} className={`list-item ${d.is_missing ? 'missing' : ''}`} onClick={async () => {
              if (d.is_missing) {
                try { await window.api.documents.locate(d.id); load(); }
                catch { /* cancelled */ }
              } else {
                try { await window.api.documents.open(d.id); load(); }
                catch (e) { alert(e instanceof Error ? e.message : 'Failed'); }
              }
            }}>
              <span>{getFileIcon(d.extension)}</span>
              <div style={{ flex: 1 }}>
                <div>{d.filename} {d.is_missing && <span className="badge badge-missing">Missing</span>}</div>
                {d.is_missing && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{shortenPath(d.path, 60)}</div>}
              </div>
            </div>
          ))
        )}
      </section>

      <section className="section">
        <h2 className="section-title">Tasks</h2>
        {tasks.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No open tasks for this course.</p>
        ) : (
          tasks.map(t => (
            <div key={t.id} className="list-item" onClick={() => navigate('/tasks')}>
              <div>
                <div>{t.title}</div>
                {t.due_date && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Due {formatDate(t.due_date)}</div>}
              </div>
            </div>
          ))
        )}
      </section>

      {showEdit && <CourseFormModal course={course} onClose={() => setShowEdit(false)} onSaved={() => { setShowEdit(false); load(); }} />}
    </div>
  );
}
