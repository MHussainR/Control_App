import { useEffect, useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import type { NavSection } from '@shared/types';

const NAV_ITEMS: { section: NavSection; path: string; icon: string; label: string }[] = [
  { section: 'dashboard', path: '/', icon: '⌂', label: 'Dashboard' },
  { section: 'courses', path: '/courses', icon: '📚', label: 'Courses' },
  { section: 'tasks', path: '/tasks', icon: '✓', label: 'Tasks' },
  { section: 'documents', path: '/documents', icon: '📄', label: 'Documents' },
  { section: 'settings', path: '/settings', icon: '⚙', label: 'Settings' },
];

export function Layout() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    window.api.settings.get().then(s => setCollapsed(s.sidebar_collapsed));
  }, []);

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
          <span className="sidebar-brand">Master's OS</span>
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
        </nav>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
