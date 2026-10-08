import type { PdfDocumentInfo } from '@shared/types';
import { formatDate, formatFileSize } from '../../../utils/format';

interface DocumentInfoPanelProps {
  info: PdfDocumentInfo;
}

export function DocumentInfoPanel({ info }: DocumentInfoPanelProps) {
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
    </div>
  );
}
