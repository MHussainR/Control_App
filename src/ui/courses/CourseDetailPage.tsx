import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { CourseWithStats, DocumentWithCourse, Note, Notebook, StudySession, TaskWithCourse, IndexProgress } from '@shared/types';
import { CourseFormModal } from './CoursesPage';
import { IndexProgressBanner } from '../components/IndexProgressBanner';
import { formatDate, getFileIcon, plural, shortenPath } from '../../utils/format';
import { openDocument } from '../../utils/openDocument';
import { CATEGORY_LABELS, CATEGORY_ORDER, groupDocuments } from '../../utils/documentCategories';

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  if (m >= 60) return `${Math.floor(m / 60)}h ${m % 60}m`;
  return `${m} min`;
}

export function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<CourseWithStats | null>(null);
  const [documents, setDocuments] = useState<DocumentWithCourse[]>([]);
  const [tasks, setTasks] = useState<TaskWithCourse[]>([]);
  const [showEdit, setShowEdit] = useState(false);
  const [indexing, setIndexing] = useState<IndexProgress | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);

  const load = async () => {
    if (!id) return;
    const [c, docs, allTasks, courseNotes, nbs, allSessions] = await Promise.all([
      window.api.courses.get(id),
      window.api.documents.list({ course_id: id }),
      window.api.tasks.list(),
      window.api.notes.list(id),
      window.api.notebooks.list(id),
      window.api.sessions.list(),
    ]);
    setCourse(c);
    setDocuments(docs);
    setTasks(allTasks.filter(t => t.course_id === id && t.status !== 'completed').slice(0, 5));
    setNotes(courseNotes.slice(0, 6));
    setNotebooks(nbs.slice(0, 6));
    setSessions(allSessions.filter(s => s.course_id === id).slice(0, 6));
  };

  useEffect(() => { load(); }, [id]);

  useEffect(() => {
    return window.api.index.onProgress(p => {
      if (p.course_id === id) {
        setIndexing(p.status === 'completed' ? null : p);
        if (p.status === 'completed') load();
      }
    });
  }, [id]);

  if (!course) return <div className="page"><p>Loading…</p></div>;

  const openCourseNotebook = async () => {
    const nb = await window.api.notebooks.forCourse(course.id);
    navigate(`/notebooks/${nb.id}`);
  };

  const handleDelete = async () => {
    if (!confirm(
      `Delete "${course.name}"?\n\n` +
      `• ${course.document_count} document records will be removed\n` +
      `• ${course.task_count} task(s) will be unlinked from this course (not deleted)\n\n` +
      `Files on disk will not be deleted.`,
    )) return;
    await window.api.courses.delete(course.id);
    navigate('/courses');
  };

  const grouped = groupDocuments(documents, course.root_directory);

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
          <button className="btn btn-primary" onClick={openCourseNotebook}>Course notebook</button>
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
        <IndexProgressBanner
          progress={indexing}
          onCancel={() => window.api.index.cancel(indexing.course_id)}
          onDismiss={() => setIndexing(null)}
        />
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
        <h2 className="section-title">Files</h2>
        {documents.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No documents indexed yet. Register a directory and rescan.</p>
        ) : (
          CATEGORY_ORDER.filter(cat => grouped[cat].length > 0).map(cat => (
            <details key={cat} open={cat !== 'other'} style={{ marginBottom: 12 }}>
              <summary style={{ cursor: 'pointer', fontWeight: 600, marginBottom: 6 }}>
                {CATEGORY_LABELS[cat]} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({grouped[cat].length})</span>
              </summary>
              {grouped[cat].map(d => (
                <div key={d.id} className={`list-item ${d.is_missing ? 'missing' : ''}`} onClick={async () => {
                  if (d.is_missing) {
                    try { await window.api.documents.locate(d.id); load(); }
                    catch { /* cancelled */ }
                  } else {
                    try { await openDocument(d.id, navigate); load(); }
                    catch (e) { alert(e instanceof Error ? e.message : 'Failed'); }
                  }
                }}>
                  <span>{getFileIcon(d.extension)}</span>
                  <div style={{ flex: 1 }}>
                    <div>{d.filename} {d.is_missing && <span className="badge badge-missing">Missing</span>}</div>
                    {d.is_missing && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{shortenPath(d.path, 60)}</div>}
                  </div>
                </div>
              ))}
            </details>
          ))
        )}
      </section>

      <section className="section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="section-title">Notes</h2>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/notes?course=${course.id}`)}>Open notes</button>
        </div>
        {notes.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No notes for this course yet.</p>
        ) : notes.map(n => (
          <div key={n.id} className="list-item" onClick={() => navigate(`/notes/${n.id}`)}>
            <div>
              <div>{n.title}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{n.type}</div>
            </div>
          </div>
        ))}
      </section>

      <section className="section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="section-title">Notebooks</h2>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/notebooks')}>Open notebooks</button>
        </div>
        {notebooks.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No notebooks for this course yet.</p>
        ) : notebooks.map(n => (
          <div key={n.id} className="list-item" onClick={() => navigate(`/notebooks/${n.id}`)}>
            <div>
              <div>{n.title}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{plural(n.page_count ?? 0, 'page')}</div>
            </div>
          </div>
        ))}
      </section>

      <section className="section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="section-title">Study time</h2>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/study')}>Sessions</button>
        </div>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          {formatDuration(sessions.filter(s => s.ended_at).reduce((sum, s) => sum + s.duration_seconds, 0))} recorded
        </p>
        {sessions.map(s => (
          <div key={s.id} className="list-item">
            <div>
              <div>{s.title ?? 'Study session'}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.activity_type ?? 'Study'}</div>
            </div>
          </div>
        ))}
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
