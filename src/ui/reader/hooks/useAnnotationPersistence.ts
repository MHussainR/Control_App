import { useCallback, useEffect, useRef, useState } from 'react';
import type { Annotation } from '@shared/types';

export type SaveStatus = 'idle' | 'saving' | 'saved';

export function useAnnotationPersistence(documentId: string | null) {
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const undoStack = useRef<Annotation[][]>([]);
  const redoStack = useRef<Annotation[][]>([]);
  const saveTimer = useRef<ReturnType<typeof setTimeout>>();
  const savedTimer = useRef<ReturnType<typeof setTimeout>>();
  const annotationsRef = useRef(annotations);
  annotationsRef.current = annotations;

  const toSaveInput = useCallback((anns: Annotation[]) =>
    anns.map(a => ({
      id: a.id,
      document_id: a.document_id,
      page: a.page,
      type: a.type,
      color: a.color,
      width: a.width,
      opacity: a.opacity,
      data: a.data,
    })), []);

  const pushUndo = useCallback((state: Annotation[]) => {
    undoStack.current.push(state.map(a => ({ ...a })));
    if (undoStack.current.length > 50) undoStack.current.shift();
    redoStack.current = [];
  }, []);

  // The one not-yet-written save. It carries its own document id, so it can never be written to
  // whichever document happens to be open when it is flushed.
  const pending = useRef<{ documentId: string; anns: Annotation[] } | null>(null);

  const flushPending = useCallback(() => {
    clearTimeout(saveTimer.current);
    const job = pending.current;
    if (!job) return;
    pending.current = null;
    void window.api.pdf.saveAnnotations(job.documentId, toSaveInput(job.anns)).then(() => {
      setSaveStatus('saved');
      clearTimeout(savedTimer.current);
      savedTimer.current = setTimeout(() => setSaveStatus('idle'), 2000);
    });
  }, [toSaveInput]);

  const scheduleSave = useCallback((anns: Annotation[]) => {
    if (!documentId) return;
    if (pending.current && pending.current.documentId !== documentId) flushPending();
    clearTimeout(saveTimer.current);
    setSaveStatus('saving');
    pending.current = { documentId, anns };
    saveTimer.current = setTimeout(flushPending, 500);
  }, [documentId, flushPending]);

  // Write anything outstanding when leaving the reader or closing the app.
  useEffect(() => {
    window.addEventListener('beforeunload', flushPending);
    return () => {
      window.removeEventListener('beforeunload', flushPending);
      flushPending();
    };
  }, [flushPending]);

  const updateAnnotations = useCallback((next: Annotation[]) => {
    pushUndo(annotationsRef.current);
    setAnnotations(next);
    scheduleSave(next);
  }, [pushUndo, scheduleSave]);

  const syncDocument = useCallback(async (docId: string) => {
    const anns = await window.api.pdf.listAnnotations(docId);
    setAnnotations(anns);
    undoStack.current = [];
    redoStack.current = [];
    return anns;
  }, []);

  const restoreAnnotations = useCallback((anns: Annotation[], undo: Annotation[][] = [], redo: Annotation[][] = []) => {
    setAnnotations(anns);
    undoStack.current = undo.map(s => s.map(a => ({ ...a })));
    redoStack.current = redo.map(s => s.map(a => ({ ...a })));
  }, []);

  const undo = useCallback(() => {
    const prev = undoStack.current.pop();
    if (!prev) return;
    redoStack.current.push(annotationsRef.current.map(a => ({ ...a })));
    setAnnotations(prev);
    scheduleSave(prev);
  }, [scheduleSave]);

  const redo = useCallback(() => {
    const next = redoStack.current.pop();
    if (!next) return;
    undoStack.current.push(annotationsRef.current.map(a => ({ ...a })));
    setAnnotations(next);
    scheduleSave(next);
  }, [scheduleSave]);

  const pushUndoState = useCallback((state: Annotation[]) => {
    pushUndo(state);
  }, [pushUndo]);

  return {
    annotations,
    setAnnotations, // direct setter for drag moves (no undo push)
    annotationsRef,
    saveStatus,
    undoStack,
    redoStack,
    pushUndo,
    pushUndoState,
    scheduleSave,
    flushPending,
    syncDocument,
    restoreAnnotations,
    updateAnnotations,
    undo,
    redo,
  };
}
