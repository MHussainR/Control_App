import { useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import type { NavSection } from '@shared/types';
import { StudyBar } from './study/StudyBar';
import { notifyStudySessionChanged } from '../utils/studySession';
import { useTheme } from '../context/ThemeContext';

const NAV_ITEMS: { section: NavSection; path: string; icon: string; label: string }[] = [
  { section: 'dashboard', path: '/', icon: '⌂', label: 'Dashboard' },
  { section: 'courses', path: '/courses', icon: '📚', label: 'Courses' },
  { section: 'tasks', path: '/tasks', icon: '✓', label: 'Tasks' },
  { section: 'documents', path: '/documents', icon: '📄', label: 'Documents' },
  { section: 'notes', path: '/notes', icon: '✎', label: 'Notes' },
  { section: 'notebooks', path: '/notebooks', icon: '📓', label: 'Notebooks' },
  { section: 'study', path: '/study', icon: '⏱', label: 'Study' },
  { section: 'settings', path: '/settings', icon: '⚙', label: 'Settings' },
];

export function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const { resolved, setTheme } = useTheme();

  useEffect(() => {
    window.api.settings.get().then(s => setCollapsed(s.sidebar_collapsed));
  }, []);

  useEffect(() => {
    const toNotes = () => navigate('/notes');
    const toNotebooks = () => navigate('/notebooks');
    const toggleStudy = async () => {
      const active = await window.api.sessions.active();
      if (active) {
        if (active.is_paused) await window.api.sessions.resume(active.id);
        else await window.api.sessions.stop(active.id);
        notifyStudySessionChanged();
        navigate('/study');
        return;
      }
      navigate('/study');
    };
    window.addEventListener('goto-notes', toNotes);
    window.addEventListener('goto-notebooks', toNotebooks);
    window.addEventListener('toggle-study-session', toggleStudy);
    return () => {
      window.removeEventListener('goto-notes', toNotes);
      window.removeEventListener('goto-notebooks', toNotebooks);
      window.removeEventListener('toggle-study-session', toggleStudy);
    };
  }, [navigate]);

  useEffect(() => {
    const section = NAV_ITEMS.find(n =>
      n.path === '/' ? location.pathname === '/' : location.pathname.startsWith(n.path)
    );
    if (section) {
      window.api.settings.update({ last_nav_section: section.section });
    }
  }, [location.pathname]);

  const toggleSidebar = () => {
    const next = !collapsed;
    setCollapsed(next);
    window.api.settings.update({ sidebar_collapsed: next });
  };

  return (
    <div className="app-layout">
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <span className="sidebar-brand">ControlDesk</span>
          <button className="btn btn-icon btn-secondary" onClick={toggleSidebar} title="Toggle sidebar">
            {collapsed ? '»' : '«'}
          </button>
        </div>
        <nav className="sidebar-nav">
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
          <button
            className="nav-item"
            onClick={() => window.dispatchEvent(new CustomEvent('open-search'))}
            title="Search (Ctrl+K)"
          >
            <span className="icon">🔍</span>
            <span>Search</span>
          </button>
          <button
            className="nav-item"
            onClick={() => setTheme(resolved === 'dark' ? 'light' : 'dark')}
            title={resolved === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <span className="icon">{resolved === 'dark' ? '☀' : '☾'}</span>
            <span>{resolved === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          </button>
        </nav>
      </aside>
      <main className="main-content">
        <StudyBar />
        <ErrorBoundary resetKey={location.pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>
    </div>
  );
}
