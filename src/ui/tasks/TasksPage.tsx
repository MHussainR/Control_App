import { useEffect, useState } from 'react';
import type { CourseWithStats, TaskPriority, TaskStatus, TaskWithCourse } from '@shared/types';
import { Modal } from '../components/Modal';
import { formatDate, priorityColor } from '../../utils/format';

const FILTERS = ['all', 'today', 'upcoming', 'overdue', 'completed'] as const;

export function TasksPage() {
  const [tasks, setTasks] = useState<TaskWithCourse[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [showCreate, setShowCreate] = useState(false);
  const [editTask, setEditTask] = useState<TaskWithCourse | null>(null);

  const load = () => window.api.tasks.list(filter === 'all' ? undefined : filter).then(setTasks);

  useEffect(() => { load(); }, [filter]);

  const complete = async (id: string) => {
    await window.api.tasks.complete(id);
    load();
  };

  const deleteTask = async (id: string) => {
    if (!confirm('Delete this task?')) return;
    await window.api.tasks.delete(id);
    load();
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Tasks</h1>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>+ New Task</button>
      </div>

      <div className="filter-bar">
        {FILTERS.map(f => (
          <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {tasks.length === 0 ? (
        <div className="empty-state">
          <h3>No tasks</h3>
          <p>Create a task to track assignments and deadlines.</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0 }}>
          {tasks.map(t => (
            <div key={t.id} className="list-item" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <button
                className="btn btn-icon"
                onClick={() => t.status !== 'completed' && complete(t.id)}
                title="Complete"
                style={{ color: t.status === 'completed' ? 'var(--success)' : 'var(--text-muted)' }}
              >
                {t.status === 'completed' ? '✓' : '○'}
              </button>
              <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => setEditTask(t)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ color: priorityColor(t.priority) }}>●</span>
                  <strong>{t.title}</strong>
                  <span className="badge" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>{t.status.replace('_', ' ')}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  {t.course_name ?? 'No course'}
                  {t.due_date && ` · Due ${formatDate(t.due_date)}`}
                </div>
              </div>
              <button className="btn btn-danger btn-sm" onClick={() => deleteTask(t.id)}>Delete</button>
            </div>
          ))}
        </div>
      )}

      {(showCreate || editTask) && (
        <TaskFormModal
          task={editTask}
          onClose={() => { setShowCreate(false); setEditTask(null); }}
          onSaved={() => { setShowCreate(false); setEditTask(null); load(); }}
        />
      )}
    </div>
  );
}

function TaskFormModal({ task, onClose, onSaved }: { task: TaskWithCourse | null; onClose: () => void; onSaved: () => void }) {
  const [title, setTitle] = useState(task?.title ?? '');
  const [courseId, setCourseId] = useState(task?.course_id ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [dueDate, setDueDate] = useState(task?.due_date ?? '');
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? 'normal');
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? 'todo');
  const [courses, setCourses] = useState<CourseWithStats[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => { window.api.courses.list().then(setCourses); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      if (task) {
        await window.api.tasks.update(task.id, { title, course_id: courseId || null, description, due_date: dueDate || null, priority, status });
      } else {
        await window.api.tasks.create({ title, course_id: courseId || undefined, description, due_date: dueDate || undefined, priority });
      }
      onSaved();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={task ? 'Edit Task' : 'New Task'} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Title</label>
          <input className="form-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="Assignment 3" autoFocus />
        </div>
        <div className="form-group">
          <label className="form-label">Course</label>
          <select className="form-select" value={courseId} onChange={e => setCourseId(e.target.value)}>
            <option value="">No course</option>
            {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Due Date</label>
          <input className="form-input" type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Priority</label>
          <select className="form-select" value={priority} onChange={e => setPriority(e.target.value as TaskPriority)}>
            <option value="low">Low</option>
            <option value="normal">Normal</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>
        {task && (
          <div className="form-group">
            <label className="form-label">Status</label>
            <select className="form-select" value={status} onChange={e => setStatus(e.target.value as TaskStatus)}>
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        )}
        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea className="form-textarea" value={description} onChange={e => setDescription(e.target.value)} />
        </div>
        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : task ? 'Save' : 'Create'}</button>
        </div>
      </form>
    </Modal>
  );
}
