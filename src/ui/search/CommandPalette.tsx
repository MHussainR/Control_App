import { useEffect, useState, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import type { CourseWithStats } from '@shared/types';

interface Command {
  id: string;
  label: string;
  action: () => void;
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const [courses, setCourses] = useState<CourseWithStats[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const baseCommands: Command[] = useMemo(() => [
    { id: 'add-course', label: 'Add Course', action: () => navigate('/courses') },
    { id: 'open-courses', label: 'Open Courses', action: () => navigate('/courses') },
    { id: 'open-documents', label: 'Open Documents', action: () => navigate('/documents') },
    { id: 'open-notes', label: 'Open Notes', action: () => navigate('/notes') },
    { id: 'open-notebooks', label: 'Open Notebooks', action: () => navigate('/notebooks') },
    { id: 'open-study', label: 'Open Study Sessions', action: () => navigate('/study') },
    { id: 'new-note', label: 'New Note', action: () => navigate('/notes') },
    { id: 'new-notebook', label: 'New Notebook', action: () => navigate('/notebooks') },
    { id: 'start-session', label: 'Start Study Session', action: () => navigate('/study') },
    { id: 'new-task', label: 'New Task', action: () => navigate('/tasks') },
    { id: 'export-note', label: 'Export current note', action: () => navigate('/notes') },
    { id: 'open-settings', label: 'Open Settings', action: () => navigate('/settings') },
    { id: 'open-dashboard', label: 'Open Dashboard', action: () => navigate('/') },
    { id: 'search', label: 'Search', action: () => window.dispatchEvent(new CustomEvent('open-search')) },
  ], [navigate]);

  const rescanCommands: Command[] = useMemo(() =>
    courses
      .filter(c => c.root_directory)
      .map(c => ({
        id: `rescan-${c.id}`,
        label: `Rescan Course: ${c.name}`,
        action: () => { void window.api.courses.rescan(c.id); },
      })),
  [courses]);

  const commands = useMemo(() => [...baseCommands, ...rescanCommands], [baseCommands, rescanCommands]);

  useEffect(() => {
    const handler = () => {
      setOpen(true);
      setQuery('');
      setSelected(0);
      window.api.courses.list().then(setCourses);
    };
    window.addEventListener('open-command-palette', handler);
    return () => window.removeEventListener('open-command-palette', handler);
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  const filtered = commands.filter(c => c.label.toLowerCase().includes(query.toLowerCase()));

  const activate = (cmd: Command) => {
    setOpen(false);
    cmd.action();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { setOpen(false); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelected(s => Math.min(s + 1, filtered.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSelected(s => Math.max(s - 1, 0)); }
    if (e.key === 'Enter' && filtered[selected]) { activate(filtered[selected]); }
  };

  if (!open) return null;

  return (
    <div className="palette-overlay" onClick={() => setOpen(false)}>
      <div className="palette" onClick={e => e.stopPropagation()}>
        <input
          ref={inputRef}
          className="palette-input"
          placeholder="Type a command…"
          value={query}
          onChange={e => { setQuery(e.target.value); setSelected(0); }}
          onKeyDown={handleKeyDown}
        />
        <div className="palette-results">
          {filtered.map((cmd, i) => (
            <div
              key={cmd.id}
              className={`palette-item ${i === selected ? 'selected' : ''}`}
              onClick={() => activate(cmd)}
              onMouseEnter={() => setSelected(i)}
            >
              <span>⌘</span>
              <div className="palette-item-title">{cmd.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
