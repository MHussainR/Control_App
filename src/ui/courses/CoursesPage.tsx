import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { CourseWithStats, IndexProgress } from '@shared/types';
import { Modal } from '../components/Modal';
import { IndexProgressBanner } from '../components/IndexProgressBanner';
import { plural, shortenPath } from '../../utils/format';

export function CoursesPage() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<CourseWithStats[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [indexing, setIndexing] = useState<IndexProgress | null>(null);

  const load = () => window.api.courses.list().then(setCourses);

  useEffect(() => { load(); }, []);

  useEffect(() => {
    return window.api.index.onProgress(p => {
      setIndexing(p.status === 'completed' ? null : p);
      if (p.status === 'completed') load();
    });
  }, []);

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Courses</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary" onClick={async () => {
            const result = await window.api.courses.importFromParent();
            if (result.created.length > 0) load();
          }}>Import from Folder</button>
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>+ Add Course</button>
        </div>
      </div>

      {indexing && (
        <IndexProgressBanner
          progress={indexing}
          onCancel={() => window.api.index.cancel(indexing.course_id)}
          onDismiss={() => setIndexing(null)}
        />
      )}

      {courses.length === 0 ? (
        <div className="empty-state">
          <h3>No courses yet</h3>
          <p>Add a course and register your existing directory to index files.</p>
        </div>
      ) : (
        <div className="card-grid">
          {courses.map(c => (
            <div key={c.id} className="card" style={{ cursor: 'pointer' }} onClick={() => navigate(`/courses/${c.id}`)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: c.color }} />
                <strong style={{ fontSize: 16 }}>{c.name}</strong>
              </div>
              {c.code && <div style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{c.code}</div>}
              {c.semester && <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{c.semester}</div>}
              {c.root_directory && (
                <div style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 4, fontFamily: 'var(--font-mono)' }}>
                  {shortenPath(c.root_directory)}
                </div>
              )}
              <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text-secondary)' }}>
                {plural(c.document_count, 'document')} · {plural(c.task_count, 'task')}
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && <CourseFormModal onClose={() => setShowCreate(false)} onSaved={() => { setShowCreate(false); load(); }} />}
    </div>
  );
}

interface CourseFormModalProps {
  onClose: () => void;
  onSaved: () => void;
  course?: CourseWithStats;
}

export function CourseFormModal({ onClose, onSaved, course }: CourseFormModalProps) {
  const [name, setName] = useState(course?.name ?? '');
  const [code, setCode] = useState(course?.code ?? '');
  const [semester, setSemester] = useState(course?.semester ?? '');
  const [description, setDescription] = useState(course?.description ?? '');
  const [color, setColor] = useState(course?.color ?? '#3b82f6');
  const [rootDir, setRootDir] = useState(course?.root_directory ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('Name is required'); return; }
    setSaving(true);
    setError('');
    try {
      if (course) {
        await window.api.courses.update(course.id, {
          name, code, semester, description, color,
          root_directory: rootDir || undefined,
        });
      } else {
        await window.api.courses.create({
          name, code, semester, description, color,
          root_directory: rootDir || undefined,
        });
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const selectDir = async () => {
    const dir = await window.api.courses.selectDirectory();
    if (dir) setRootDir(dir);
  };

  return (
    <Modal title={course ? 'Edit Course' : 'Add Course'} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        {error && <div style={{ color: 'var(--danger)', marginBottom: 12, fontSize: 13 }}>{error}</div>}
        <div className="form-group">
          <label className="form-label">Name</label>
          <input className="form-input" value={name} onChange={e => setName(e.target.value)} placeholder="Modern Control Theory" autoFocus />
        </div>
        <div className="form-group">
          <label className="form-label">Course Code</label>
          <input className="form-input" value={code} onChange={e => setCode(e.target.value)} placeholder="CSE-501" />
        </div>
        <div className="form-group">
          <label className="form-label">Semester</label>
          <input className="form-input" value={semester} onChange={e => setSemester(e.target.value)} placeholder="Fall 2026" />
        </div>
        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea className="form-textarea" value={description} onChange={e => setDescription(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Color</label>
          <input type="color" value={color} onChange={e => setColor(e.target.value)} style={{ width: 48, height: 32, border: 'none', cursor: 'pointer' }} />
        </div>
        <div className="form-group">
          <label className="form-label">Directory</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input className="form-input" value={rootDir} onChange={e => setRootDir(e.target.value)} placeholder="~/Masters/Modern-Control/" style={{ flex: 1 }} />
            <button type="button" className="btn btn-secondary" onClick={selectDir}>Browse</button>
          </div>
        </div>
        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : course ? 'Save' : 'Create'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
