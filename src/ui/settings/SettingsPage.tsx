import { useEffect, useState } from 'react';
import type { AppSettings, CourseWithStats, Theme } from '@shared/types';
import { useTheme } from '../../context/ThemeContext';
import { Toast } from '../components/Toast';

export function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [courses, setCourses] = useState<CourseWithStats[]>([]);
  const [toast, setToast] = useState('');
  const [version, setVersion] = useState('');

  useEffect(() => {
    Promise.all([
      window.api.settings.get(),
      window.api.courses.list(),
      window.api.app.getVersion(),
    ]).then(([s, c, v]) => {
      setSettings(s);
      setCourses(c);
      setVersion(v);
    });
  }, []);

  const update = async (partial: Partial<AppSettings>) => {
    const updated = await window.api.settings.update(partial);
    setSettings(updated);
  };

  const handleBackup = async () => {
    try {
      const path = await window.api.settings.backup();
      setToast(`Backup saved: ${path}`);
    } catch (e) {
      setToast(e instanceof Error ? e.message : 'Backup failed');
    }
  };

  const handleExport = async () => {
    try {
      const data = await window.api.settings.export();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `masters-os-export-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setToast('Metadata exported successfully');
    } catch (e) {
      setToast(e instanceof Error ? e.message : 'Export failed');
    }
  };

  if (!settings) return <div className="page"><p>Loading…</p></div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
      </div>

      <section className="section">
        <h2 className="section-title">General</h2>
        <div className="card">
          <div className="form-group">
            <label className="form-label">Theme</label>
            <select className="form-select" value={theme} onChange={e => setTheme(e.target.value as Theme)} style={{ maxWidth: 200 }}>
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Default Course</label>
            <select className="form-select" value={settings.default_course_id ?? ''} onChange={e => update({ default_course_id: e.target.value || null })} style={{ maxWidth: 300 }}>
              <option value="">None</option>
              {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Startup Behavior</label>
            <select className="form-select" value={settings.startup_behavior} onChange={e => update({ startup_behavior: e.target.value as AppSettings['startup_behavior'] })} style={{ maxWidth: 200 }}>
              <option value="dashboard">Open Dashboard</option>
              <option value="last_section">Restore Last Section</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={settings.restore_pdf_workspace}
                onChange={e => update({ restore_pdf_workspace: e.target.checked })}
              />
              Restore PDF workspace on startup
            </label>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
              Reopen PDF tabs from your last reading session when launching the app.
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Files</h2>
        <div className="card">
          <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 12 }}>
            Registered directories are managed per course. Go to Courses to add or change directories.
          </p>
          {courses.filter(c => c.root_directory).map(c => (
            <div key={c.id} style={{ fontFamily: 'var(--font-mono)', fontSize: 12, padding: '4px 0', color: 'var(--text-muted)' }}>
              {c.name}: {c.root_directory}
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Database</h2>
        <div className="card" style={{ display: 'flex', gap: 12 }}>
          <button className="btn btn-secondary" onClick={handleBackup}>Backup Now</button>
          <button className="btn btn-secondary" onClick={handleExport}>Export Metadata (JSON)</button>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Keyboard Shortcuts</h2>
        <div className="card">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 13 }}>
            <span>Global Search</span><span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>Ctrl+K</span>
            <span>Command Palette</span><span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>Ctrl+Shift+P</span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 12 }}>Custom shortcut configuration coming in a future release.</p>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">About</h2>
        <div className="card">
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            ControlDesk v{version} — study workspace for courses, PDFs, notebooks and notes
          </p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
            Local-first academic workspace. No telemetry. No cloud sync.
          </p>
        </div>
      </section>

      {toast && <Toast message={toast} onClose={() => setToast('')} />}
    </div>
  );
}
