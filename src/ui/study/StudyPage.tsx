import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { CourseWithStats, DocumentWithCourse, Note, Notebook, StudySession } from '@shared/types';
import { notifyStudySessionChanged } from '../../utils/studySession';

const ACTIVITIES = ['Reading', 'Notes', 'Assignment', 'Revision'];

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m >= 60) return `${Math.floor(m / 60)}h ${m % 60}m`;
  return `${m} min ${s}s`;
}

function dayLabel(iso: string): string {
  const d = new Date(iso);
  const today = new Date();
  const yest = new Date();
  yest.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yest.toDateString()) return 'Yesterday';
  const weekAgo = new Date();
  weekAgo.setDate(today.getDate() - 7);
  if (d > weekAgo) return 'This Week';
  return d.toLocaleDateString();
}

function liveElapsed(session: StudySession): number {
  if (session.ended_at) return session.duration_seconds;
  const raw = Math.floor((Date.now() - Date.parse(session.started_at)) / 1000);
  let paused = session.paused_seconds;
  if (session.is_paused && session.pause_started_at) {
    paused += Math.max(0, Math.floor((Date.now() - Date.parse(session.pause_started_at)) / 1000));
  }
  return Math.max(0, raw - paused);
}

export function StudyPage() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [active, setActive] = useState<StudySession | null>(null);
  const [courses, setCourses] = useState<CourseWithStats[]>([]);
  const [docs, setDocs] = useState<DocumentWithCourse[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState('');
  const [activity, setActivity] = useState('Reading');
  const [documentId, setDocumentId] = useState('');
  const [noteId, setNoteId] = useState('');
  const [notebookId, setNotebookId] = useState('');
  const [elapsed, setElapsed] = useState(0);

  const load = async () => {
    const [list, act, c, d, n, nb] = await Promise.all([
      window.api.sessions.list(),
      window.api.sessions.active(),
      window.api.courses.list(),
      window.api.documents.list(),
      window.api.notes.list(),
      window.api.notebooks.list(),
    ]);
    setSessions(list);
    setActive(act);
    setCourses(c);
    setDocs(d);
    setNotes(n);
    setNotebooks(nb);
  };

  useEffect(() => { void load(); }, []);

  useEffect(() => {
    if (!active) return;
    const tick = () => setElapsed(liveElapsed(active));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [active]);

  const groups = sessions.reduce<Record<string, StudySession[]>>((acc, s) => {
    const key = dayLabel(s.started_at);
    (acc[key] ??= []).push(s);
    return acc;
  }, {});

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Study Sessions</h1>
      </div>

      <section className="section">
        <div className="card">
          {active ? (
            <div>
              <div style={{ fontSize: 18, fontWeight: 600 }}>{active.title ?? 'Study session'}</div>
              <div style={{ color: 'var(--text-muted)', margin: '8px 0' }}>
                {active.activity_type ?? 'Study'} · {active.course_name ?? 'No course'}
                {active.is_paused ? ' · Paused' : ''}
              </div>
              <div style={{ fontSize: 28, fontVariantNumeric: 'tabular-nums' }}>{formatDuration(elapsed)}</div>
              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                {active.is_paused ? (
                  <button className="btn btn-secondary" onClick={async () => {
                    await window.api.sessions.resume(active.id);
                    await load();
                    notifyStudySessionChanged();
                  }}>Resume</button>
                ) : (
                  <button className="btn btn-secondary" onClick={async () => {
                    await window.api.sessions.pause(active.id);
                    await load();
                    notifyStudySessionChanged();
                  }}>Pause</button>
                )}
                <button className="btn btn-primary" onClick={async () => {
                  await window.api.sessions.stop(active.id);
                  await load();
                  notifyStudySessionChanged();
                }}>Finish</button>
              </div>
            </div>
          ) : (
            <form onSubmit={async e => {
              e.preventDefault();
              await window.api.sessions.start({
                title: title || `${activity} session`,
                course_id: courseId || undefined,
                activity_type: activity,
                document_id: documentId || undefined,
                note_id: noteId || undefined,
                notebook_id: notebookId || undefined,
              });
              setTitle('');
              await load();
              notifyStudySessionChanged();
            }}>
              <div className="form-group">
                <label className="form-label">Start a session</label>
                <input className="form-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="Lecture 8 — controllability" />
              </div>
              <div className="form-group">
                <label className="form-label">Activity</label>
                <select className="form-select" value={activity} onChange={e => setActivity(e.target.value)}>
                  {ACTIVITIES.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
              <div className="form-group">
                <select className="form-select" value={courseId} onChange={e => setCourseId(e.target.value)}>
                  <option value="">No course</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Linked PDF</label>
                <select className="form-select" value={documentId} onChange={e => setDocumentId(e.target.value)}>
                  <option value="">None</option>
                  {docs.filter(d => !courseId || d.course_id === courseId).map(d => <option key={d.id} value={d.id}>{d.filename}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Linked note</label>
                <select className="form-select" value={noteId} onChange={e => setNoteId(e.target.value)}>
                  <option value="">None</option>
                  {notes.filter(n => !courseId || n.course_id === courseId).map(n => <option key={n.id} value={n.id}>{n.title}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Linked notebook</label>
                <select className="form-select" value={notebookId} onChange={e => setNotebookId(e.target.value)}>
                  <option value="">None</option>
                  {notebooks.filter(n => !courseId || n.course_id === courseId).map(n => <option key={n.id} value={n.id}>{n.title}</option>)}
                </select>
              </div>
              <button className="btn btn-primary" type="submit">Start</button>
            </form>
          )}
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">History</h2>
        {sessions.length === 0 ? (
          <p className="muted">No sessions recorded yet.</p>
        ) : Object.entries(groups).map(([label, items]) => (
          <div key={label} style={{ marginBottom: 16 }}>
            <h3 className="section-title">{label}</h3>
            <div className="card" style={{ padding: 0 }}>
              {items.map(s => (
                <div key={s.id} className="list-item" onClick={() => {
                  if (s.document_id) navigate(`/reader/${s.document_id}`);
                  else if (s.note_id) navigate(`/notes/${s.note_id}`);
                  else if (s.notebook_id) navigate(`/notebooks/${s.notebook_id}`);
                }}>
                  <div>
                    <div>{s.title ?? 'Study session'}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {s.activity_type ?? 'Study'} · {s.course_name ?? 'No course'}
                    </div>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {s.ended_at ? formatDuration(s.duration_seconds) : 'In progress'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
