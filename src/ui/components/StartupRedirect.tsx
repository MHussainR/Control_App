import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import type { NavSection } from '@shared/types';

const NAV_PATHS: Record<NavSection, string> = {
  dashboard: '/',
  courses: '/courses',
  tasks: '/tasks',
  documents: '/documents',
  notes: '/notes',
  notebooks: '/notebooks',
  study: '/study',
  search: '/',
  settings: '/settings',
};

export function StartupRedirect() {
  const navigate = useNavigate();
  const applied = useRef(false);

  useEffect(() => {
    if (applied.current) return;
    applied.current = true;

    window.api.settings.get().then(s => {
      if (s.startup_behavior !== 'last_section') return;
      const target = NAV_PATHS[s.last_nav_section] ?? '/';
      if (target !== '/') {
        navigate(target, { replace: true });
      }
    });
  }, [navigate]);

  return null;
}
