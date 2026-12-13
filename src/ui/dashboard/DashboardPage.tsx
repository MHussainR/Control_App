import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { DashboardData } from '@shared/types';
import { formatDate, getFileIcon, plural, priorityColor } from '../../utils/format';
import { openDocument } from '../../utils/openDocument';

export function DashboardPage() {
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardData | null>(null);

  const load = () => window.api.dashboard.get().then(setData);

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const unsubIndex = window.api.index.onProgress(p => {
      if (p.status === 'completed') load();
    });
    const unsubPending = window.api.pending.onChanged(() => load());
    return () => { unsubIndex(); unsubPending(); };
  }, []);

  if (!data) return <div className="page"><p>Loading…</p></div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">{data.greeting}</h1>
      </div>

      {data.pending_files.length > 0 && (
        <section className="section">
          <h2 className="section-title">New Files Detected</h2>
          {data.pending_files.map(pf => (
            <div key={pf.id} className="card" style={{ marginBottom: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong>{pf.filename}</strong>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{pf.course_name}</div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-primary btn-sm" onClick={async () => {
                  await window.api.pending.add(pf.id);
                  load();
                }}>Add</button>
                <button className="btn btn-secondary btn-sm" onClick={async () => {
                  await window.api.pending.ignore(pf.id);
                  load();
                }}>Ignore</button>
              </div>
            </div>
          ))}
        </section>
      )}

      <section className="section">
        <h2 className="section-title">Courses</h2>
        {data.courses.length === 0 ? (
          <div className="empty-state">
            <h3>No courses yet</h3>
            <p>Create a course and register your master's directory to get started.</p>
            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/courses')}>
              Add Course
            </button>
          </div>
        ) : (
          <div className="card-grid">
            {data.courses.map(c => (
              <div key={c.id} className="card list-item" style={{ flexDirection: 'column', alignItems: 'flex-start', cursor: 'pointer' }}
                onClick={() => navigate(`/courses/${c.id}`)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: c.color, flexShrink: 0 }} />
                  <strong>{c.name}</strong>
                </div>
                {c.code && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.code}</span>}
                <span style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                  {plural(c.document_count, 'document')} · {plural(c.open_task_count, 'open task')}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {(data.overdue_tasks.length > 0 || data.upcoming_tasks.length > 0) && (
        <section className="section">
          <h2 className="section-title">Upcoming</h2>
          {[...data.overdue_tasks, ...data.upcoming_tasks].slice(0, 5).map(t => (
            <div key={t.id} className="list-item" onClick={() => navigate('/tasks')}>
              <span style={{ color: priorityColor(t.priority) }}>●</span>
              <div>
                <div>{t.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {t.course_name ?? 'No course'}{t.due_date ? ` · Due ${formatDate(t.due_date)}` : ''}
                </div>
              </div>
            </div>
          ))}
        </section>
      )}

      {data.active_session && (
        <section className="section">
          <h2 className="section-title">Study session</h2>
          <div className="card list-item" onClick={() => navigate('/study')}>
            <div>
              <strong>{data.active_session.title ?? 'In progress'}</strong>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{data.active_session.course_name ?? 'No course'}</div>
            </div>
          </div>
        </section>
      )}

      {data.recent_notes.length > 0 && (
        <section className="section">
          <h2 className="section-title">Recent Notes</h2>
          {data.recent_notes.map(n => (
            <div key={n.id} className="list-item" onClick={() => navigate(`/notes/${n.id}`)}>
              <span>✎</span>
              <div>
                <div>{n.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{n.course_name ?? 'No course'}</div>
              </div>
            </div>
          ))}
        </section>
      )}

      {data.recent_documents.length > 0 && (
        <section className="section">
          <h2 className="section-title">Recently Opened</h2>
          {data.recent_documents.map(d => (
            <div key={d.id} className="list-item" onClick={async () => {
              try { await openDocument(d.id, navigate); load(); }
              catch (e) { alert(e instanceof Error ? e.message : 'Failed to open'); }
            }}>
              <span>{getFileIcon(d.extension)}</span>
              <div>
                <div>{d.filename}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{d.course_name}</div>
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
