import { useEffect } from 'react';

export function useKeyboardShortcuts() {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const isMod = e.ctrlKey || e.metaKey;

      if (isMod && e.key === 'k') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('open-search'));
      }

      if (isMod && e.shiftKey && (e.key === 'P' || e.key === 'p')) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('open-command-palette'));
      }

      if (isMod && e.shiftKey && (e.key === 'N' || e.key === 'n')) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('goto-notebooks'));
      } else if (isMod && (e.key === 'n' || e.key === 'N') && !e.shiftKey) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('goto-notes'));
      }

      if (isMod && e.shiftKey && (e.key === 'S' || e.key === 's')) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('toggle-study-session'));
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);
}
