import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { NoteLink, PdfDocumentInfo } from '@shared/types';
import { formatDate, formatFileSize } from '../../../utils/format';

interface DocumentInfoPanelProps {
  info: PdfDocumentInfo;
}

export function DocumentInfoPanel({ info }: DocumentInfoPanelProps) {
  const navigate = useNavigate();
  const [backlinks, setBacklinks] = useState<NoteLink[]>([]);
  const [titles, setTitles] = useState<Record<string, string>>({});

  useEffect(() => {
    void window.api.notes.backlinks('document', info.document_id).then(async links => {
      setBacklinks(links);
      const map: Record<string, string> = {};
      await Promise.all(links.map(async l => {
        const note = await window.api.notes.get(l.note_id);
        map[l.note_id] = note?.title ?? 'Note';
      }));
      setTitles(map);
    });
  }, [info.document_id]);

  return (
    <div className="pdf-panel pdf-info-panel">
      <div className="pdf-panel-title">Document Info</div>
      <dl className="pdf-info-list">
        <dt>Filename</dt>
        <dd>{info.filename}</dd>
        <dt>Course</dt>
        <dd>{info.course_name}{info.course_code ? ` (${info.course_code})` : ''}</dd>
        <dt>Size</dt>
        <dd>{formatFileSize(info.file_size)}</dd>
        {info.modified_at && (
          <>
            <dt>Modified</dt>
            <dd>{formatDate(info.modified_at)}</dd>
          </>
        )}
        {info.page_count != null && (
          <>
            <dt>Pages</dt>
            <dd>{info.page_count}</dd>
          </>
        )}
        <dt>Annotations</dt>
        <dd>{info.annotation_count} on {info.annotated_page_count} pages</dd>
        <dt>Bookmarks</dt>
        <dd>{info.bookmark_count}</dd>
        <dt>Page Notes</dt>
        <dd>{info.page_note_count}</dd>
      </dl>
      <div className="pdf-panel-title" style={{ marginTop: 16 }}>Referenced by</div>
      {backlinks.length === 0 ? (
        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>No notes linked to this PDF yet.</p>
      ) : backlinks.map(l => (
        <button key={l.id} className="btn btn-secondary btn-sm" style={{ display: 'block', marginBottom: 6 }}
          onClick={() => navigate(`/notes/${l.note_id}`)}>
          {titles[l.note_id] ?? 'Note'}{l.page ? ` · p.${l.page}` : ''}
        </button>
      ))}
    </div>
  );
}
