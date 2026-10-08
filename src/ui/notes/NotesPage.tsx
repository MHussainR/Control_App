import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import type { CourseWithStats, Note, NoteType } from '@shared/types';
import { formatDate } from '../../utils/format';
import { Modal } from '../components/Modal';

export function NotesPage() {
  const navigate = useNavigate();
  const [notes, setNotes] = useState<Note[]>([]);
  const [courses, setCourses] = useState<CourseWithStats[]>([]);
  const [params] = useSearchParams();
  const [courseFilter, setCourseFilter] = useState(params.get('course') ?? '');
  const [showCreate, setShowCreate] = useState(false);

  const load = async () => {
    const [n, c] = await Promise.all([
      window.api.notes.list(courseFilter || undefined),
      window.api.courses.list(),
    ]);
    setNotes(n);
    setCourses(c);
  };

  useEffect(() => { void load(); }, [courseFilter]);

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Notes</h1>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>New Note</button>
      </div>
      <div className="filter-bar">
        <select value={courseFilter} onChange={e => setCourseFilter(e.target.value)}>
          <option value="">All courses</option>
          {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      {notes.length === 0 ? (
        <div className="empty-state">
          <h3>No notes yet</h3>
          <p>{courseFilter ? 'No notes for this course yet.' : 'Write Markdown notes with equations and link them to lectures.'}</p>
          <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => setShowCreate(true)}>Create note</button>
        </div>
      ) : (
        <div className="card-grid">
          {notes.map(n => (
            <div key={n.id} className="card list-item" style={{ flexDirection: 'column', alignItems: 'flex-start' }}
              onClick={() => navigate(`/notes/${n.id}`)}>
              <strong>{n.title}</strong>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {n.type} · {n.course_name ?? 'No course'} · {formatDate(n.updated_at)}
              </span>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 6 }}>
                {n.content.slice(0, 120) || 'Empty'}
              </span>
            </div>
          ))}
        </div>
      )}
      {showCreate && (
        <CreateNoteModal courses={courses} onClose={() => setShowCreate(false)} onCreated={id => {
          setShowCreate(false);
          navigate(`/notes/${id}`);
        }} />
      )}
    </div>
  );
}

function CreateNoteModal({ courses, onClose, onCreated }: {
  courses: CourseWithStats[];
  onClose: () => void;
  onCreated: (id: string) => void;
}) {
  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState('');
  const [type, setType] = useState<NoteType>('markdown');

  return (
    <Modal title="New Note" onClose={onClose}>
      <form onSubmit={async e => {
        e.preventDefault();
        if (!title.trim()) return;
        const note = await window.api.notes.create({ title, course_id: courseId || undefined, type });
        onCreated(note.id);
      }}>
        <div className="form-group">
          <label className="form-label">Title</label>
          <input className="form-input" value={title} onChange={e => setTitle(e.target.value)} autoFocus placeholder="Controllability" />
        </div>
        <div className="form-group">
          <label className="form-label">Course</label>
          <select className="form-select" value={courseId} onChange={e => setCourseId(e.target.value)}>
            <option value="">None</option>
            {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Type</label>
          <select className="form-select" value={type} onChange={e => setType(e.target.value as NoteType)}>
            <option value="markdown">Markdown</option>
            <option value="handwritten">Handwritten</option>
            <option value="mixed">Mixed</option>
          </select>
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary">Create</button>
        </div>
      </form>
    </Modal>
  );
}
