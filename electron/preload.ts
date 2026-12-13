import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from '../shared/ipc.js';
import type { IpcApi, AnnotationSaveInput } from '../shared/ipc.js';

const api: IpcApi = {
  courses: {
    list: () => ipcRenderer.invoke(IPC_CHANNELS.COURSES_LIST),
    get: (id) => ipcRenderer.invoke(IPC_CHANNELS.COURSES_GET, id),
    create: (input) => ipcRenderer.invoke(IPC_CHANNELS.COURSES_CREATE, input),
    update: (id, input) => ipcRenderer.invoke(IPC_CHANNELS.COURSES_UPDATE, id, input),
    delete: (id) => ipcRenderer.invoke(IPC_CHANNELS.COURSES_DELETE, id),
    rescan: (id) => ipcRenderer.invoke(IPC_CHANNELS.COURSES_RESCAN, id),
    selectDirectory: () => ipcRenderer.invoke(IPC_CHANNELS.COURSES_SELECT_DIRECTORY),
    importFromParent: (parentDir?: string) => ipcRenderer.invoke(IPC_CHANNELS.COURSES_IMPORT_FROM_PARENT, parentDir),
  },
  documents: {
    list: (filters) => ipcRenderer.invoke(IPC_CHANNELS.DOCUMENTS_LIST, filters),
    get: (id) => ipcRenderer.invoke(IPC_CHANNELS.DOCUMENTS_GET, id),
    open: (id) => ipcRenderer.invoke(IPC_CHANNELS.DOCUMENTS_OPEN, id),
    openExternal: (id) => ipcRenderer.invoke(IPC_CHANNELS.DOCUMENTS_OPEN_EXTERNAL, id),
    openDirectory: (courseId) => ipcRenderer.invoke(IPC_CHANNELS.DOCUMENTS_OPEN_DIRECTORY, courseId),
    locate: (id) => ipcRenderer.invoke(IPC_CHANNELS.DOCUMENTS_LOCATE, id),
    recentByCourse: (courseId, limit) => ipcRenderer.invoke(IPC_CHANNELS.DOCUMENTS_RECENT_BY_COURSE, courseId, limit),
  },
  pdf: {
    load: (documentId) => ipcRenderer.invoke(IPC_CHANNELS.PDF_LOAD, documentId),
    getUrl: (documentId) => ipcRenderer.invoke(IPC_CHANNELS.PDF_GET_URL, documentId),
    getDocumentInfo: (documentId) => ipcRenderer.invoke(IPC_CHANNELS.PDF_DOCUMENT_INFO, documentId),
    getWorkspace: () => ipcRenderer.invoke(IPC_CHANNELS.PDF_WORKSPACE_GET),
    saveWorkspace: (state) => ipcRenderer.invoke(IPC_CHANNELS.PDF_WORKSPACE_SAVE, state),
    getReadingState: (documentId) => ipcRenderer.invoke(IPC_CHANNELS.PDF_READING_STATE_GET, documentId),
    saveReadingState: (state) => ipcRenderer.invoke(IPC_CHANNELS.PDF_READING_STATE_SAVE, state),
    listAnnotations: (documentId) => ipcRenderer.invoke(IPC_CHANNELS.PDF_ANNOTATIONS_LIST, documentId),
    saveAnnotations: (documentId: string, items: AnnotationSaveInput[]) =>
      ipcRenderer.invoke(IPC_CHANNELS.PDF_ANNOTATIONS_SAVE, documentId, items),
    deleteAnnotation: (id) => ipcRenderer.invoke(IPC_CHANNELS.PDF_ANNOTATIONS_DELETE, id),
    listBookmarks: (documentId) => ipcRenderer.invoke(IPC_CHANNELS.PDF_BOOKMARKS_LIST, documentId),
    createBookmark: (documentId, page, title, note) =>
      ipcRenderer.invoke(IPC_CHANNELS.PDF_BOOKMARKS_CREATE, documentId, page, title, note),
    deleteBookmark: (id) => ipcRenderer.invoke(IPC_CHANNELS.PDF_BOOKMARKS_DELETE, id),
    getPageNote: (documentId, page) => ipcRenderer.invoke(IPC_CHANNELS.PDF_PAGE_NOTE_GET, documentId, page),
    savePageNote: (documentId, page, content) =>
      ipcRenderer.invoke(IPC_CHANNELS.PDF_PAGE_NOTE_SAVE, documentId, page, content),
    exportAnnotated: (documentId) => ipcRenderer.invoke(IPC_CHANNELS.PDF_EXPORT, documentId),
    loadFile: (filePath) => ipcRenderer.invoke(IPC_CHANNELS.PDF_LOAD_FILE, filePath),
  },
  tasks: {
    list: (filter) => ipcRenderer.invoke(IPC_CHANNELS.TASKS_LIST, filter),
    create: (input) => ipcRenderer.invoke(IPC_CHANNELS.TASKS_CREATE, input),
    update: (id, input) => ipcRenderer.invoke(IPC_CHANNELS.TASKS_UPDATE, id, input),
    delete: (id) => ipcRenderer.invoke(IPC_CHANNELS.TASKS_DELETE, id),
    complete: (id) => ipcRenderer.invoke(IPC_CHANNELS.TASKS_COMPLETE, id),
  },
  search: {
    query: (q) => ipcRenderer.invoke(IPC_CHANNELS.SEARCH_QUERY, q),
  },
  dashboard: {
    get: () => ipcRenderer.invoke(IPC_CHANNELS.DASHBOARD_GET),
  },
  settings: {
    get: () => ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_GET),
    update: (partial) => ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_UPDATE, partial),
    backup: () => ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_BACKUP),
    export: () => ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_EXPORT),
  },
  pending: {
    list: () => ipcRenderer.invoke(IPC_CHANNELS.PENDING_FILES_LIST),
    add: (id) => ipcRenderer.invoke(IPC_CHANNELS.PENDING_FILES_ADD, id),
    ignore: (id) => ipcRenderer.invoke(IPC_CHANNELS.PENDING_FILES_IGNORE, id),
    onChanged: (callback) => {
      const handler = () => callback();
      ipcRenderer.on(IPC_CHANNELS.PENDING_FILES_CHANGED, handler);
      return () => ipcRenderer.removeListener(IPC_CHANNELS.PENDING_FILES_CHANGED, handler);
    },
  },
  tags: {
    list: () => ipcRenderer.invoke(IPC_CHANNELS.TAGS_LIST),
    create: (name, color) => ipcRenderer.invoke(IPC_CHANNELS.TAGS_CREATE, name, color),
    listForDocument: (documentId) => ipcRenderer.invoke(IPC_CHANNELS.TAGS_LIST_FOR_DOCUMENT, documentId),
    setForDocument: (documentId, tagIds) => ipcRenderer.invoke(IPC_CHANNELS.TAGS_SET_FOR_DOCUMENT, documentId, tagIds),
  },
  index: {
    cancel: (courseId) => ipcRenderer.invoke(IPC_CHANNELS.INDEX_CANCEL, courseId),
    onProgress: (callback) => {
      const handler = (_: unknown, progress: unknown) => callback(progress as import('../shared/types.js').IndexProgress);
      ipcRenderer.on(IPC_CHANNELS.INDEX_PROGRESS, handler);
      return () => ipcRenderer.removeListener(IPC_CHANNELS.INDEX_PROGRESS, handler);
    },
  },
  app: {
    getVersion: () => ipcRenderer.invoke(IPC_CHANNELS.APP_GET_VERSION),
  },
  notes: {
    list: (courseId) => ipcRenderer.invoke(IPC_CHANNELS.NOTES_LIST, courseId),
    get: (id) => ipcRenderer.invoke(IPC_CHANNELS.NOTES_GET, id),
    create: (input) => ipcRenderer.invoke(IPC_CHANNELS.NOTES_CREATE, input),
    update: (id, input) => ipcRenderer.invoke(IPC_CHANNELS.NOTES_UPDATE, id, input),
    delete: (id) => ipcRenderer.invoke(IPC_CHANNELS.NOTES_DELETE, id),
    exportMarkdown: (id) => ipcRenderer.invoke(IPC_CHANNELS.NOTES_EXPORT, id),
    listLinks: (noteId) => ipcRenderer.invoke(IPC_CHANNELS.NOTES_LINKS_LIST, noteId),
    createLink: (input) => ipcRenderer.invoke(IPC_CHANNELS.NOTES_LINKS_CREATE, input),
    deleteLink: (id) => ipcRenderer.invoke(IPC_CHANNELS.NOTES_LINKS_DELETE, id),
    backlinks: (targetType, targetId) => ipcRenderer.invoke(IPC_CHANNELS.NOTES_BACKLINKS, targetType, targetId),
    listStrokes: (noteId) => ipcRenderer.invoke(IPC_CHANNELS.NOTES_STROKES_LIST, noteId),
    saveStrokes: (noteId, strokes) => ipcRenderer.invoke(IPC_CHANNELS.NOTES_STROKES_SAVE, noteId, strokes),
  },
  notebooks: {
    list: (courseId) => ipcRenderer.invoke(IPC_CHANNELS.NOTEBOOKS_LIST, courseId),
    get: (id) => ipcRenderer.invoke(IPC_CHANNELS.NOTEBOOKS_GET, id),
    create: (input) => ipcRenderer.invoke(IPC_CHANNELS.NOTEBOOKS_CREATE, input),
    update: (id, input) => ipcRenderer.invoke(IPC_CHANNELS.NOTEBOOKS_UPDATE, id, input),
    delete: (id) => ipcRenderer.invoke(IPC_CHANNELS.NOTEBOOKS_DELETE, id),
    listPages: (notebookId) => ipcRenderer.invoke(IPC_CHANNELS.NOTEBOOKS_PAGES, notebookId),
    addPage: (notebookId, title) => ipcRenderer.invoke(IPC_CHANNELS.NOTEBOOKS_PAGE_ADD, notebookId, title),
    updatePage: (id, input) => ipcRenderer.invoke(IPC_CHANNELS.NOTEBOOKS_PAGE_UPDATE, id, input),
    deletePage: (id) => ipcRenderer.invoke(IPC_CHANNELS.NOTEBOOKS_PAGE_DELETE, id),
    reorderPages: (notebookId, pageIds) => ipcRenderer.invoke(IPC_CHANNELS.NOTEBOOKS_PAGES_REORDER, notebookId, pageIds),
    listStrokes: (pageId) => ipcRenderer.invoke(IPC_CHANNELS.NOTEBOOKS_STROKES_LIST, pageId),
    saveStrokes: (pageId, strokes) => ipcRenderer.invoke(IPC_CHANNELS.NOTEBOOKS_STROKES_SAVE, pageId, strokes),
    exportMarkdown: (id) => ipcRenderer.invoke(IPC_CHANNELS.NOTEBOOKS_EXPORT, id),
    preparePdfImport: (documentId) => ipcRenderer.invoke(IPC_CHANNELS.NOTEBOOKS_IMPORT_PREPARE, documentId),
    preparePdfImportFromFile: () => ipcRenderer.invoke(IPC_CHANNELS.NOTEBOOKS_IMPORT_PREPARE_FILE),
    saveImportAsset: (notebookId, pageNum, data, ext, prefix) =>
      ipcRenderer.invoke(IPC_CHANNELS.NOTEBOOKS_IMPORT_SAVE_ASSET, notebookId, pageNum, data, ext, prefix),
    forCourse: courseId => ipcRenderer.invoke(IPC_CHANNELS.NOTEBOOKS_FOR_COURSE, courseId),
    findPdfPage: documentId => ipcRenderer.invoke(IPC_CHANNELS.NOTEBOOKS_PDF_PAGE_LOOKUP, documentId),
    preparePdfPageImport: documentId => ipcRenderer.invoke(IPC_CHANNELS.NOTEBOOKS_IMPORT_PREPARE_COURSE_PAGE, documentId),
    cancelPdfPageImport: (notebookId, pageId, assetPrefix) =>
      ipcRenderer.invoke(IPC_CHANNELS.NOTEBOOKS_IMPORT_CANCEL_PAGE, notebookId, pageId, assetPrefix),
    finalizePdfImport: (input) => ipcRenderer.invoke(IPC_CHANNELS.NOTEBOOKS_IMPORT_FINALIZE, input),
    cancelPdfImport: (notebookId) => ipcRenderer.invoke(IPC_CHANNELS.NOTEBOOKS_IMPORT_CANCEL, notebookId),
  },
  sessions: {
    list: () => ipcRenderer.invoke(IPC_CHANNELS.SESSIONS_LIST),
    active: () => ipcRenderer.invoke(IPC_CHANNELS.SESSIONS_ACTIVE),
    start: (input) => ipcRenderer.invoke(IPC_CHANNELS.SESSIONS_START, input),
    stop: (id) => ipcRenderer.invoke(IPC_CHANNELS.SESSIONS_STOP, id),
    pause: (id) => ipcRenderer.invoke(IPC_CHANNELS.SESSIONS_PAUSE, id),
    resume: (id) => ipcRenderer.invoke(IPC_CHANNELS.SESSIONS_RESUME, id),
  },
};

contextBridge.exposeInMainWorld('api', api);
