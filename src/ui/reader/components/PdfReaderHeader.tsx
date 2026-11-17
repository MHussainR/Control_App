import type { PdfDocumentInfo } from '@shared/types';

interface ReaderTab { documentId: string; filename: string; }

interface PdfReaderHeaderProps {
  tabs: ReaderTab[];
  activeId: string | null;
  activeTab?: ReaderTab;
  docInfo: PdfDocumentInfo | null;
  saveStatus: 'idle' | 'saving' | 'saved';
  onBack: () => void;
  onSwitchTab: (id: string) => void;
  onCloseTab: (id: string) => void;
  onFocusMode: () => void;
  onExport: () => void;
  onOpenExternal: () => void;
  onCreateNote?: () => void;
  onCopySnippet?: () => void;
  onAnnotateInNotebook?: () => void;
}

export function PdfReaderHeader({
  tabs, activeId, activeTab, docInfo, saveStatus,
  onBack, onSwitchTab, onCloseTab, onFocusMode, onExport, onOpenExternal, onCreateNote, onCopySnippet, onAnnotateInNotebook,
}: PdfReaderHeaderProps) {
  return (
    <div className="pdf-reader-header">
      <button className="btn btn-secondary btn-sm" onClick={onBack}>← Back</button>
      <div className="pdf-header-title">
        <span className="pdf-header-filename">{activeTab?.filename ?? 'PDF'}</span>
        {docInfo && <span className="pdf-header-subtitle">{docInfo.course_name}{docInfo.course_code ? ` · ${docInfo.course_code}` : ''}</span>}
      </div>
      <div className="pdf-tabs">
        {tabs.map(tab => (
          <div key={tab.documentId} className={`pdf-tab ${tab.documentId === activeId ? 'active' : ''}`} onClick={() => onSwitchTab(tab.documentId)}>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{tab.filename}</span>
            <button className="pdf-tab-close" onClick={e => { e.stopPropagation(); onCloseTab(tab.documentId); }}>×</button>
          </div>
        ))}
      </div>
      <span className="pdf-save-status">{saveStatus === 'saving' ? 'Saving…' : saveStatus === 'saved' ? '✓ Saved' : ''}</span>
      <button className="btn btn-secondary btn-sm" onClick={onFocusMode}>Focus</button>
      {onAnnotateInNotebook && <button className="btn btn-secondary btn-sm" onClick={onAnnotateInNotebook}>Open in course notebook</button>}
      {onCreateNote && <button className="btn btn-secondary btn-sm" onClick={onCreateNote}>Note from page</button>}
      {onCopySnippet && <button className="btn btn-secondary btn-sm" onClick={onCopySnippet}>Snippet → note</button>}
      <button className="btn btn-secondary btn-sm" onClick={onExport}>Export PDF</button>
      <button className="btn btn-secondary btn-sm" onClick={onOpenExternal}>Open Externally</button>
    </div>
  );
}
