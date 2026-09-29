import type { IndexProgress } from '@shared/types';

interface IndexProgressBannerProps {
  progress: IndexProgress;
  onCancel?: () => void;
  onDismiss?: () => void;
}

export function IndexProgressBanner({ progress, onCancel, onDismiss }: IndexProgressBannerProps) {
  if (progress.status === 'running') {
    const pct = progress.total ? Math.round((progress.current / progress.total) * 100) : 0;
    return (
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>Indexing {progress.course_name}…</div>
          {onCancel && (
            <button className="btn btn-secondary btn-sm" onClick={onCancel}>Cancel</button>
          )}
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          {progress.current} / {progress.total} files
          {progress.current_file && ` — ${progress.current_file}`}
        </div>
      </div>
    );
  }

  if (progress.status === 'error') {
    return (
      <div className="card" style={{ marginBottom: 16, borderColor: 'var(--danger)' }}>
        <div style={{ color: 'var(--danger)', fontWeight: 500 }}>Indexing failed: {progress.course_name}</div>
        <div style={{ fontSize: 13, marginTop: 4 }}>{progress.error}</div>
        {onDismiss && <button className="btn btn-secondary btn-sm" style={{ marginTop: 8 }} onClick={onDismiss}>Dismiss</button>}
      </div>
    );
  }

  if (progress.status === 'cancelled') {
    return (
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ color: 'var(--text-secondary)' }}>Indexing cancelled for {progress.course_name}.</div>
        {onDismiss && <button className="btn btn-secondary btn-sm" style={{ marginTop: 8 }} onClick={onDismiss}>Dismiss</button>}
      </div>
    );
  }

  return null;
}
