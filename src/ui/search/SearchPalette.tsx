import { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { SearchResult } from '@shared/types';
import { getFileIcon } from '../../utils/format';
import { openDocument } from '../../utils/openDocument';

export function SearchPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const openHandler = () => { setOpen(true); setQuery(''); setResults([]); setSelected(0); };
    window.addEventListener('open-search', openHandler);
    return () => window.removeEventListener('open-search', openHandler);
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const t = setTimeout(() => {
      window.api.search.query(query).then(setResults);
    }, 150);
    return () => clearTimeout(t);
  }, [query]);

  const activate = useCallback(async (result: SearchResult) => {
    setOpen(false);
    if (result.type === 'course') {
      navigate(`/courses/${result.id}`);
    } else if (result.type === 'task') {
      navigate('/tasks');
    } else if (result.type === 'document') {
      try {
        await openDocument(result.id, navigate);
      } catch (e) {
        if (e instanceof Error && e.message !== 'Cancelled') {
          alert(e.message);
        }
      }
    } else if (result.type === 'note') {
      navigate(`/notes/${result.id}`);
    } else if (result.type === 'notebook') {
      const path = result.notebook_id
        ? `/notebooks/${result.notebook_id}?page=${result.id}`
        : `/notebooks/${result.id}`;
      navigate(path);
    } else if (result.type === 'tag') {
      navigate(`/documents?tag=${result.id}`);
    } else if (result.type === 'bookmark' || result.type === 'page_note') {
      try {
        await openDocument(result.id, navigate, result.page ?? undefined);
      } catch (e) {
        if (e instanceof Error && e.message !== 'Cancelled') {
          alert(e.message);
        }
      }
    }
  }, [navigate]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { setOpen(false); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelected(s => Math.min(s + 1, results.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSelected(s => Math.max(s - 1, 0)); }
    if (e.key === 'Enter' && results[selected]) { activate(results[selected]); }
  };

  if (!open) return null;

  const icon = (r: SearchResult) => {
    if (r.type === 'document') return getFileIcon(r.path ? '.' + r.path.split('.').pop() : null);
    if (r.type === 'task') return '📝';
    if (r.type === 'note') return '✎';
    if (r.type === 'notebook') return '📓';
    if (r.type === 'tag') return '🏷';
    if (r.type === 'bookmark') return '★';
    if (r.type === 'page_note') return '📌';
    return '📚';
  };

  const resultKey = (r: SearchResult, index: number) =>
    `${r.type}-${r.id}-${r.page ?? ''}-${r.notebook_id ?? ''}-${index}`;

  return (
    <div className="palette-overlay" onClick={() => setOpen(false)}>
      <div className="palette" onClick={e => e.stopPropagation()}>
        <input
          ref={inputRef}
          className="palette-input"
          placeholder="Search courses, documents, notes, tasks, tags…"
          value={query}
          onChange={e => { setQuery(e.target.value); setSelected(0); }}
          onKeyDown={handleKeyDown}
        />
        <div className="palette-results">
          {results.length === 0 && query && <div style={{ padding: 16, color: 'var(--text-muted)' }}>No results</div>}
          {results.map((r, i) => (
            <div
              key={resultKey(r, i)}
              className={`palette-item ${i === selected ? 'selected' : ''}`}
              onClick={() => activate(r)}
              onMouseEnter={() => setSelected(i)}
            >
              <span>{icon(r)}</span>
              <div>
                <div className="palette-item-title">{r.title}</div>
                <div className="palette-item-sub">{r.subtitle}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
