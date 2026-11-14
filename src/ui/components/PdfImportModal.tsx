import type { PdfImportProgress } from '../../utils/importPdfNotebook';

interface PdfImportModalProps {
  progress: PdfImportProgress;
}

export function PdfImportModal({ progress }: PdfImportModalProps) {
  const pct = progress.total > 0 ? Math.round((progress.current / progress.total) * 100) : 0;

  return (
    <div className="modal-overlay" style={{ zIndex: 2000 }}>
      <div className="modal" style={{ minWidth: 360 }}>
        <h3 style={{ margin: '0 0 12px' }}>Importing PDF</h3>
        <p style={{ margin: '0 0 12px', color: 'var(--text-muted)', fontSize: 13 }}>{progress.message}</p>
        <div style={{ height: 8, background: 'var(--border-subtle)', borderRadius: 4, overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              width: `${pct}%`,
              background: 'var(--accent)',
              transition: 'width 0.2s ease',
            }}
          />
        </div>
        <p style={{ margin: '8px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>
          {progress.phase === 'loading' ? 'Preparing…' : `${progress.current} / ${progress.total} pages`}
        </p>
      </div>
    </div>
  );
}
