export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDate(dateStr: string | null): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatDateTime(dateStr: string | null): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function shortenPath(p: string, maxLen = 50): string {
  if (p.length <= maxLen) return p;
  const home = p.replace(/^\/home\/[^/]+/, '~');
  if (home.length <= maxLen) return home;
  return '…' + p.slice(-(maxLen - 1));
}

/** "1 task", "2 tasks". */
export function plural(n: number, word: string): string {
  return `${n} ${n === 1 ? word : `${word}s`}`;
}

export function getFileIcon(ext: string | null): string {
  switch (ext) {
    case '.pdf': return '📄';
    case '.md': case '.txt': return '📝';
    case '.py': return '🐍';
    case '.m': return '📐';
    case '.ipynb': return '📓';
    case '.tex': return '📜';
    case '.csv': return '📊';
    case '.png': case '.jpg': case '.jpeg': case '.svg': return '🖼';
    default: return '📎';
  }
}

export function priorityColor(priority: string): string {
  switch (priority) {
    case 'urgent': return 'var(--priority-urgent)';
    case 'high': return 'var(--priority-high)';
    case 'normal': return 'var(--priority-normal)';
    default: return 'var(--priority-low)';
  }
}
