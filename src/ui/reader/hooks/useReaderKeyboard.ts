import { useEffect, useRef } from 'react';
import type { ReaderTool } from '@shared/types';

export interface UseReaderKeyboardOptions {
  tool: ReaderTool;
  selectedId: string | null;
  currentPage: number;
  totalPages: number;
  onGoToPage: (page: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  onDeleteSelected: () => void;
  onAddBookmark: () => void;
  onSetTool: (tool: ReaderTool) => void;
  onSetZoom: (fn: (z: number) => number) => void;
  onToggleSearch: () => void;
  onSetFocusMode: (v: boolean) => void;
  onSetShowSearch: (fn: (s: boolean) => boolean) => void;
  onSetSpacePan: (v: boolean) => void;
  /** Arrow keys: return true when the key was handled (so the browser's own scrolling is suppressed). */
  onArrowKey: (key: 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight', shift: boolean) => boolean;
}

export function useReaderKeyboard(opts: UseReaderKeyboardOptions) {
  const optsRef = useRef(opts);
  optsRef.current = opts;

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const o = optsRef.current;
      const tag = (e.target as HTMLElement).tagName;
      const typing = tag === 'INPUT' || tag === 'TEXTAREA';
      if (e.key === 'Escape') { o.onSetFocusMode(false); o.onSetShowSearch(() => false); return; }
      if (e.key === ' ' && !typing) { e.preventDefault(); o.onSetSpacePan(true); return; }
      if (e.key === 'Delete' && !typing && o.tool === 'select' && o.selectedId) {
        e.preventDefault();
        o.onDeleteSelected();
        return;
      }
      if (e.ctrlKey && e.key === 'z') { e.preventDefault(); o.onUndo(); return; }
      if (e.ctrlKey && e.shiftKey && (e.key === 'Z' || e.key === 'z')) { e.preventDefault(); o.onRedo(); return; }
      if (typing) return;
      if (
        (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight')
        && !e.ctrlKey && !e.metaKey && !e.altKey && tag !== 'SELECT'
      ) {
        if (o.onArrowKey(e.key, e.shiftKey)) e.preventDefault();
        return;
      }
      if (e.key === 'PageUp' || e.key === 'p' || e.key === 'P') { e.preventDefault(); o.onGoToPage(Math.max(1, o.currentPage - 1)); }
      if (e.key === 'PageDown' || e.key === 'n' || e.key === 'N') { e.preventDefault(); o.onGoToPage(Math.min(o.totalPages, o.currentPage + 1)); }
      if (e.key === 'Home') { e.preventDefault(); o.onGoToPage(1); }
      if (e.key === 'End') { e.preventDefault(); o.onGoToPage(o.totalPages); }
      if (e.ctrlKey && e.key === 'f') { e.preventDefault(); o.onToggleSearch(); }
      if (e.ctrlKey && (e.key === '=' || e.key === '+')) { e.preventDefault(); o.onSetZoom(z => Math.min(4, z + 0.25)); }
      if (e.ctrlKey && e.key === '-') { e.preventDefault(); o.onSetZoom(z => Math.max(0.25, z - 0.25)); }
      if (e.ctrlKey && e.key === '0') { e.preventDefault(); o.onSetZoom(() => 1); }
      if (e.key === 'e' || e.key === 'E') o.onSetTool('eraser');
      if (e.key === 'h' || e.key === 'H') o.onSetTool('highlighter');
      if (e.key === 'v' || e.key === 'V') o.onSetTool('select');
      if (!e.ctrlKey && !e.metaKey && (e.key === 'b' || e.key === 'B')) { e.preventDefault(); o.onAddBookmark(); }
    };
    const upHandler = (e: KeyboardEvent) => { if (e.key === ' ') optsRef.current.onSetSpacePan(false); };
    window.addEventListener('keydown', handler);
    window.addEventListener('keyup', upHandler);
    return () => { window.removeEventListener('keydown', handler); window.removeEventListener('keyup', upHandler); };
  }, []);
}
