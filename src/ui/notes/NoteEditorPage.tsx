import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { CourseWithStats, DocumentWithCourse, Note, NoteEditorMode, NoteLink, PageStroke } from '@shared/types';
import { MarkdownPreview } from './MarkdownPreview';
import { HandwritingPad } from '../notebooks/HandwritingPad';
import { Modal } from '../components/Modal';
import { openDocument } from '../../utils/openDocument';

export function NoteEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [note, setNote] = useState<Note | null>(null);
  const [mode, setMode] = useState<NoteEditorMode>('split');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [links, setLinks] = useState<NoteLink[]>([]);
  const [backlinks, setBacklinks] = useState<NoteLink[]>([]);
  const [courses, setCourses] = useState<CourseWithStats[]>([]);
  const [docs, setDocs] = useState<DocumentWithCourse[]>([]);
  const [showLink, setShowLink] = useState(false);
  const [toast, setToast] = useState('');
  const [inkStrokes, setInkStrokes] = useState<PageStroke[]>([]);
  const [backlinkTitles, setBacklinkTitles] = useState<Record<string, string>>({});
  const saveTimer = useRef<ReturnType<typeof setTimeout>>();

  const load = async () => {
    if (!id) return;
    const [n, l, bl, c, d, strokes] = await Promise.all([
      window.api.notes.get(id),
      window.api.notes.listLinks(id),
      window.api.notes.backlinks('note', id),
      window.api.courses.list(),
      window.api.documents.list(),
      window.api.notes.listStrokes(id),
    ]);
    if (!n) return;
    setNote(n);
    setTitle(n.title);
    setContent(n.content);
    setLinks(l);
    setBacklinks(bl);
    setCourses(c);
    setDocs(d.filter(doc => !n.course_id || doc.course_id === n.course_id));
    setInkStrokes(strokes);
    if (n.type === 'handwritten') setMode('edit');
    const titles: Record<string, string> = {};
    await Promise.all(bl.map(async link => {
      const src = await window.api.notes.get(link.note_id);
      titles[link.note_id] = src?.title ?? 'Note';
    }));
    setBacklinkTitles(titles);
  };

  useEffect(() => { void load(); }, [id]);

  const scheduleSave = (nextTitle: string, nextContent: string) => {
    if (!id) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      const updated = await window.api.notes.update(id, { title: nextTitle, content: nextContent });
      setNote(updated);
    }, 400);
  };

  if (!note) return <div className="page"><p>Loading…</p></div>;

  const showEditor = mode === 'edit' || mode === 'split';
  const showPreview = mode === 'preview' || mode === 'split';
  const showInk = note.type === 'handwritten' || note.type === 'mixed';

  return (
    <div className="page note-editor">
      <div className="page-header">
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flex: 1 }}>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/notes')}>← Notes</button>
          <input className="form-input" style={{ maxWidth: 360 }} value={title}
            onChange={e => { setTitle(e.target.value); scheduleSave(e.target.value, content); }} />
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {(['edit', 'split', 'preview'] as NoteEditorMode[]).map(m => (
            <button key={m} className={`btn btn-sm ${mode === m ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setMode(m)}>
              {m}
            </button>
          ))}
          <button className="btn btn-secondary btn-sm" onClick={() => setShowLink(true)}>Link PDF</button>
          <button className="btn btn-secondary btn-sm" onClick={async () => {
            if (!id) return;
            try {
              const path = await window.api.notes.exportMarkdown(id);
              setToast(`Exported: ${path}`);
            } catch (e) {
              if (e instanceof Error && e.message !== 'Cancelled') setToast(e.message);
            }
          }}>Export</button>
          <button className="btn btn-danger btn-sm" onClick={async () => {
            if (!id || !confirm('Delete this note?')) return;
            await window.api.notes.delete(id);
            navigate('/notes');
          }}>Delete</button>
        </div>
      </div>

      {toast && <div className="toast" onClick={() => setToast('')}>{toast}</div>}

      <div className="note-meta">
        {note.course_name ?? 'No course'} · autosave on
        {note.created_from && ` · from ${note.created_from}`}
      </div>

      {showEditor && (
        <div className="math-toolbar">
          {['$\\alpha$', '$\\beta$', '$\\gamma$', '$$\\dot{x}=Ax+Bu$$', '$rank(C)=n$'].map(snippet => (
            <button key={snippet} className="btn btn-sm btn-secondary" onClick={() => {
              const next = content ? `${content} ${snippet}` : snippet;
              setContent(next);
              scheduleSave(title, next);
            }}>{snippet}</button>
          ))}
        </div>
      )}
      <div className={`note-body ${mode}`}>
        {showEditor && (
          <textarea
            className="note-textarea"
            value={content}
            onChange={e => { setContent(e.target.value); scheduleSave(title, e.target.value); }}
            placeholder="Write Markdown. Use $...$ or $$...$$ for math."
          />
        )}
        {showPreview && <MarkdownPreview content={content} />}
      </div>

      {showInk && id && (
        <div className="note-ink">
          <h3 className="section-title">Handwriting</h3>
          <HandwritingPad key={id} noteId={id} initialStrokes={inkStrokes} />
        </div>
      )}

      <div className="note-links">
        <div>
          <h3 className="section-title">Links</h3>
          {links.length === 0 && <p className="muted">No linked documents yet.</p>}
          {links.map(l => {
            const doc = docs.find(d => d.id === l.target_id);
            return (
              <div key={l.id} className="list-item" onClick={() => {
                if (l.target_type === 'document') void openDocument(l.target_id, navigate, l.page ?? undefined);
                if (l.target_type === 'note') navigate(`/notes/${l.target_id}`);
                if (l.target_type === 'notebook') navigate(`/notebooks/${l.target_id}`);
              }}>
                <div>
                  <div>{doc?.filename ?? `${l.target_type}`} {l.page ? `· p.${l.page}` : ''}</div>
                  {l.snippet && <div className="muted">{l.snippet}</div>}
                </div>
                <button className="btn btn-danger btn-sm" onClick={async e => {
                  e.stopPropagation();
                  await window.api.notes.deleteLink(l.id);
                  void load();
                }}>×</button>
              </div>
            );
          })}
        </div>
        <div>
          <h3 className="section-title">Backlinks</h3>
          {backlinks.length === 0 && <p className="muted">Nothing references this note yet.</p>}
          {backlinks.map(l => (
            <div key={l.id} className="list-item" onClick={() => navigate(`/notes/${l.note_id}`)}>
              {backlinkTitles[l.note_id] ?? 'Note'}
            </div>
          ))}
        </div>
      </div>

      {showLink && (
        <Modal title="Link to PDF" onClose={() => setShowLink(false)}>
          <form onSubmit={async e => {
            e.preventDefault();
            const form = e.target as HTMLFormElement;
            const docId = (form.elements.namedItem('doc') as HTMLSelectElement).value;
            const page = Number((form.elements.namedItem('page') as HTMLInputElement).value);
            const snippet = (form.elements.namedItem('snippet') as HTMLInputElement).value;
            if (!id || !docId) return;
            await window.api.notes.createLink({
              note_id: id,
              target_type: 'document',
              target_id: docId,
              page: page || undefined,
              snippet: snippet || undefined,
            });
            setShowLink(false);
            void load();
          }}>
            <div className="form-group">
              <label className="form-label">Document</label>
              <select className="form-select" name="doc">
                {docs.length === 0 && <option value="">No PDFs indexed for this course</option>}
                {docs.map(d => <option key={d.id} value={d.id}>{d.filename}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Page</label>
              <input className="form-input" name="page" type="number" min={1} placeholder="optional" />
            </div>
            <div className="form-group">
              <label className="form-label">Snippet / quote</label>
              <input className="form-input" name="snippet" placeholder="copied equation or excerpt" />
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowLink(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Link</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
