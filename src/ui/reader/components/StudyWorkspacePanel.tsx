import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Note, Notebook, TaskWithCourse } from '@shared/types';
import { openDocument } from '../../../utils/openDocument';

interface StudyWorkspacePanelProps {
  courseId: string | null;
  documentId: string | null;
  currentPage: number;
  width: number;
  onResize: (width: number) => void;
}

export function StudyWorkspacePanel({ courseId, documentId, currentPage, width, onResize }: StudyWorkspacePanelProps) {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<TaskWithCourse[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);

  useEffect(() => {
    if (!courseId) {
      setTasks([]);
      setNotes([]);
      setNotebooks([]);
      return;
    }
    void Promise.all([
      window.api.tasks.list(),
      window.api.notes.list(courseId),
      window.api.notebooks.list(courseId),
    ]).then(([allTasks, courseNotes, courseNotebooks]) => {
      setTasks(allTasks.filter(t => t.course_id === courseId && t.status !== 'completed').slice(0, 8));
      setNotes(courseNotes.slice(0, 6));
      setNotebooks(courseNotebooks.slice(0, 6));
    });
  }, [courseId]);

  return (
    <>
      <div className="pdf-split-resize" onMouseDown={e => {
        const startX = e.clientX;
        const startW = width;
        const onMove = (ev: MouseEvent) => onResize(Math.max(240, Math.min(520, startW - (ev.clientX - startX))));
        const onUp = () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
      }} />
      <aside className="pdf-split-note study-workspace" style={{ width }}>
        <div className="pdf-panel-title">Study workspace</div>
        {!courseId ? (
          <p style={{ fontSize: 12, color: 'var(--text-muted)', padding: '0 12px' }}>No course linked to this PDF.</p>
        ) : (
          <>
            <section className="study-workspace-section">
              <h4>Tasks</h4>
              {tasks.length === 0 ? (
                <p className="muted">No open tasks for this course.</p>
              ) : tasks.map(t => (
                <button key={t.id} className="study-workspace-item" onClick={() => navigate('/tasks')}>
                  <span>{t.title}</span>
                  {t.document_id && (
                    <span className="muted" onClick={e => {
                      e.stopPropagation();
                      void openDocument(t.document_id!, navigate, t.page ?? undefined);
                    }}>PDF{t.page ? ` p.${t.page}` : ''}</span>
                  )}
                </button>
              ))}
            </section>
            <section className="study-workspace-section">
              <h4>Notes</h4>
              {notes.length === 0 ? (
                <p className="muted">No notes yet.</p>
              ) : notes.map(n => (
                <button key={n.id} className="study-workspace-item" onClick={() => navigate(`/notes/${n.id}`)}>
                  {n.title}
                </button>
              ))}
              <button className="btn btn-sm btn-secondary" style={{ marginTop: 6 }} onClick={() => navigate(`/notes?course=${courseId}`)}>
                All notes
              </button>
            </section>
            <section className="study-workspace-section">
              <h4>Notebooks</h4>
              {notebooks.length === 0 ? (
                <p className="muted">No notebooks yet.</p>
              ) : notebooks.map(nb => (
                <button key={nb.id} className="study-workspace-item" onClick={() => navigate(`/notebooks/${nb.id}`)}>
                  {nb.title}
                </button>
              ))}
            </section>
            {documentId && (
              <button className="btn btn-sm btn-primary" style={{ margin: '12px' }} onClick={async () => {
                const note = await window.api.notes.create({
                  title: `Page ${currentPage} notes`,
                  course_id: courseId,
                  type: 'mixed',
                  created_from: `pdf:${documentId}:${currentPage}`,
                });
                await window.api.notes.createLink({
                  note_id: note.id,
                  target_type: 'document',
                  target_id: documentId,
                  page: currentPage,
                });
                navigate(`/notes/${note.id}`);
              }}>
                New note for page {currentPage}
              </button>
            )}
          </>
        )}
      </aside>
    </>
  );
}
