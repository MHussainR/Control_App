import type {
  AppSettings,
  Annotation,
  Bookmark,
  CreateCourseInput,
  CreateTaskInput,
  DashboardData,
  Document,
  DocumentFilters,
  DocumentReadingState,
  DocumentWithCourse,
  ExportData,
  IndexProgress,
  OpenDocumentResult,
  PageNote,
  PdfDocumentInfo,
  PdfNotebookImportFinalizeInput,
  PdfNotebookImportPrepareFileResult,
  PdfNotebookImportPrepareResult,
  PdfWorkspaceState,
  PendingFile,
  SearchResult,
  Task,
  TaskWithCourse,
  UpdateCourseInput,
  UpdateTaskInput,
  Course,
  CourseWithStats,
  Tag,
  Note,
  Notebook,
  NotebookPage,
  NoteLink,
  PageStroke,
  StudySession,
  CreateNoteInput,
  UpdateNoteInput,
  CreateNotebookInput,
  CreateNoteLinkInput,
  StartSessionInput,
} from './types';

// Re-export AnnotationInput from types - define inline for IPC
export interface AnnotationSaveInput {
  id?: string;
  document_id: string;
  page: number;
  type: Annotation['type'];
  color: string;
  width: number;
  opacity: number;
  data: string;
}

export const IPC_CHANNELS = {
  // Courses
  COURSES_LIST: 'courses:list',
  COURSES_GET: 'courses:get',
  COURSES_CREATE: 'courses:create',
  COURSES_UPDATE: 'courses:update',
  COURSES_DELETE: 'courses:delete',
  COURSES_RESCAN: 'courses:rescan',
  COURSES_SELECT_DIRECTORY: 'courses:selectDirectory',
  COURSES_IMPORT_FROM_PARENT: 'courses:importFromParent',

  // Documents
  DOCUMENTS_LIST: 'documents:list',
  DOCUMENTS_GET: 'documents:get',
  DOCUMENTS_OPEN: 'documents:open',
  DOCUMENTS_OPEN_EXTERNAL: 'documents:openExternal',
  DOCUMENTS_OPEN_DIRECTORY: 'documents:openDirectory',
  DOCUMENTS_LOCATE: 'documents:locate',
  DOCUMENTS_RECENT_BY_COURSE: 'documents:recentByCourse',

  // PDF
  PDF_LOAD: 'pdf:load',
  PDF_GET_URL: 'pdf:getUrl',
  PDF_DOCUMENT_INFO: 'pdf:documentInfo',
  PDF_WORKSPACE_GET: 'pdf:workspace:get',
  PDF_WORKSPACE_SAVE: 'pdf:workspace:save',
  PDF_READING_STATE_GET: 'pdf:readingState:get',
  PDF_READING_STATE_SAVE: 'pdf:readingState:save',
  PDF_ANNOTATIONS_LIST: 'pdf:annotations:list',
  PDF_ANNOTATIONS_SAVE: 'pdf:annotations:save',
  PDF_ANNOTATIONS_DELETE: 'pdf:annotations:delete',
  PDF_BOOKMARKS_LIST: 'pdf:bookmarks:list',
  PDF_BOOKMARKS_CREATE: 'pdf:bookmarks:create',
  PDF_BOOKMARKS_DELETE: 'pdf:bookmarks:delete',
  PDF_PAGE_NOTE_GET: 'pdf:pageNote:get',
  PDF_PAGE_NOTE_SAVE: 'pdf:pageNote:save',
  PDF_EXPORT: 'pdf:export',

  // Tasks
  TASKS_LIST: 'tasks:list',
  TASKS_CREATE: 'tasks:create',
  TASKS_UPDATE: 'tasks:update',
  TASKS_DELETE: 'tasks:delete',
  TASKS_COMPLETE: 'tasks:complete',

  // Search
  SEARCH_QUERY: 'search:query',

  // Dashboard
  DASHBOARD_GET: 'dashboard:get',

  // Settings
  SETTINGS_GET: 'settings:get',
  SETTINGS_UPDATE: 'settings:update',
  SETTINGS_BACKUP: 'settings:backup',
  SETTINGS_EXPORT: 'settings:export',

  // Indexing
  INDEX_PROGRESS: 'index:progress',
  INDEX_CANCEL: 'index:cancel',

  // File watcher
  PENDING_FILES_LIST: 'pending:list',
  PENDING_FILES_ADD: 'pending:add',
  PENDING_FILES_IGNORE: 'pending:ignore',
  PENDING_FILES_CHANGED: 'pending:changed',

  // Tags
  TAGS_LIST: 'tags:list',
  TAGS_CREATE: 'tags:create',
  TAGS_LIST_FOR_DOCUMENT: 'tags:listForDocument',
  TAGS_SET_FOR_DOCUMENT: 'tags:setForDocument',

  // App
  APP_GET_VERSION: 'app:getVersion',

  NOTES_LIST: 'notes:list',
  NOTES_GET: 'notes:get',
  NOTES_CREATE: 'notes:create',
  NOTES_UPDATE: 'notes:update',
  NOTES_DELETE: 'notes:delete',
  NOTES_EXPORT: 'notes:export',
  NOTES_LINKS_LIST: 'notes:links:list',
  NOTES_LINKS_CREATE: 'notes:links:create',
  NOTES_LINKS_DELETE: 'notes:links:delete',
  NOTES_BACKLINKS: 'notes:backlinks',
  NOTES_STROKES_LIST: 'notes:strokes:list',
  NOTES_STROKES_SAVE: 'notes:strokes:save',

  NOTEBOOKS_LIST: 'notebooks:list',
  NOTEBOOKS_GET: 'notebooks:get',
  NOTEBOOKS_CREATE: 'notebooks:create',
  NOTEBOOKS_UPDATE: 'notebooks:update',
  NOTEBOOKS_DELETE: 'notebooks:delete',
  NOTEBOOKS_PAGES: 'notebooks:pages',
  NOTEBOOKS_PAGE_ADD: 'notebooks:page:add',
  NOTEBOOKS_PAGE_UPDATE: 'notebooks:page:update',
  NOTEBOOKS_PAGE_DELETE: 'notebooks:page:delete',
  NOTEBOOKS_PAGES_REORDER: 'notebooks:pages:reorder',
  NOTEBOOKS_STROKES_LIST: 'notebooks:strokes:list',
  NOTEBOOKS_STROKES_SAVE: 'notebooks:strokes:save',
  NOTEBOOKS_EXPORT: 'notebooks:export',
  NOTEBOOKS_IMPORT_PREPARE: 'notebooks:import:prepare',
  NOTEBOOKS_IMPORT_PREPARE_FILE: 'notebooks:import:prepareFile',
  NOTEBOOKS_IMPORT_SAVE_ASSET: 'notebooks:import:saveAsset',
  NOTEBOOKS_IMPORT_FINALIZE: 'notebooks:import:finalize',
  NOTEBOOKS_IMPORT_CANCEL: 'notebooks:import:cancel',
  NOTEBOOKS_FOR_COURSE: 'notebooks:forCourse',
  NOTEBOOKS_PDF_PAGE_LOOKUP: 'notebooks:pdfPage:lookup',
  NOTEBOOKS_IMPORT_PREPARE_COURSE_PAGE: 'notebooks:import:prepareCoursePage',
  NOTEBOOKS_IMPORT_CANCEL_PAGE: 'notebooks:import:cancelPage',

  PDF_LOAD_FILE: 'pdf:loadFile',

  SESSIONS_LIST: 'sessions:list',
  SESSIONS_ACTIVE: 'sessions:active',
  SESSIONS_START: 'sessions:start',
  SESSIONS_STOP: 'sessions:stop',
  SESSIONS_PAUSE: 'sessions:pause',
  SESSIONS_RESUME: 'sessions:resume',
} as const;

export interface IpcApi {
  courses: {
    list: () => Promise<CourseWithStats[]>;
    get: (id: string) => Promise<CourseWithStats | null>;
    create: (input: CreateCourseInput) => Promise<Course>;
    update: (id: string, input: UpdateCourseInput) => Promise<Course>;
    delete: (id: string) => Promise<{ documents: number; tasks_unlinked: number }>;
    rescan: (id: string) => Promise<void>;
    selectDirectory: () => Promise<string | null>;
    importFromParent: (parentDir?: string) => Promise<{ created: Course[]; skipped: string[] }>;
  };
  documents: {
    list: (filters?: DocumentFilters) => Promise<DocumentWithCourse[]>;
    get: (id: string) => Promise<DocumentWithCourse | null>;
    open: (id: string) => Promise<OpenDocumentResult>;
    openExternal: (id: string) => Promise<void>;
    openDirectory: (courseId: string) => Promise<void>;
    locate: (id: string) => Promise<Document>;
    recentByCourse: (courseId: string, limit?: number) => Promise<DocumentWithCourse[]>;
  };
  pdf: {
    load: (documentId: string) => Promise<Uint8Array>;
    getUrl: (documentId: string) => Promise<string>;
    getDocumentInfo: (documentId: string) => Promise<PdfDocumentInfo>;
    getWorkspace: () => Promise<PdfWorkspaceState | null>;
    saveWorkspace: (state: PdfWorkspaceState) => Promise<void>;
    getReadingState: (documentId: string) => Promise<DocumentReadingState | null>;
    saveReadingState: (state: Omit<DocumentReadingState, 'updated_at'>) => Promise<DocumentReadingState>;
    listAnnotations: (documentId: string) => Promise<Annotation[]>;
    saveAnnotations: (documentId: string, annotations: AnnotationSaveInput[]) => Promise<void>;
    deleteAnnotation: (id: string) => Promise<void>;
    listBookmarks: (documentId: string) => Promise<Bookmark[]>;
    createBookmark: (documentId: string, page: number, title: string, note?: string) => Promise<Bookmark>;
    deleteBookmark: (id: string) => Promise<void>;
    getPageNote: (documentId: string, page: number) => Promise<PageNote | null>;
    savePageNote: (documentId: string, page: number, content: string) => Promise<PageNote>;
    exportAnnotated: (documentId: string) => Promise<string>;
    loadFile: (filePath: string) => Promise<Uint8Array>;
  };
  tasks: {
    list: (filter?: string) => Promise<TaskWithCourse[]>;
    create: (input: CreateTaskInput) => Promise<Task>;
    update: (id: string, input: UpdateTaskInput) => Promise<Task>;
    delete: (id: string) => Promise<void>;
    complete: (id: string) => Promise<Task>;
  };
  search: {
    query: (q: string) => Promise<SearchResult[]>;
  };
  dashboard: {
    get: () => Promise<DashboardData>;
  };
  settings: {
    get: () => Promise<AppSettings>;
    update: (settings: Partial<AppSettings>) => Promise<AppSettings>;
    backup: () => Promise<string>;
    export: () => Promise<ExportData>;
  };
  pending: {
    list: () => Promise<PendingFile[]>;
    add: (id: string) => Promise<void>;
    ignore: (id: string) => Promise<void>;
    onChanged: (callback: () => void) => () => void;
  };
  tags: {
    list: () => Promise<Tag[]>;
    create: (name: string, color?: string) => Promise<Tag>;
    listForDocument: (documentId: string) => Promise<Tag[]>;
    setForDocument: (documentId: string, tagIds: string[]) => Promise<void>;
  };
  index: {
    cancel: (courseId: string) => Promise<void>;
    onProgress: (callback: (progress: IndexProgress) => void) => () => void;
  };
  app: {
    getVersion: () => Promise<string>;
  };
  notes: {
    list: (courseId?: string) => Promise<Note[]>;
    get: (id: string) => Promise<Note | null>;
    create: (input: CreateNoteInput) => Promise<Note>;
    update: (id: string, input: UpdateNoteInput) => Promise<Note>;
    delete: (id: string) => Promise<void>;
    exportMarkdown: (id: string) => Promise<string>;
    listLinks: (noteId: string) => Promise<NoteLink[]>;
    createLink: (input: CreateNoteLinkInput) => Promise<NoteLink>;
    deleteLink: (id: string) => Promise<void>;
    backlinks: (targetType: string, targetId: string) => Promise<NoteLink[]>;
    listStrokes: (noteId: string) => Promise<PageStroke[]>;
    saveStrokes: (noteId: string, strokes: PageStroke[]) => Promise<void>;
  };
  notebooks: {
    list: (courseId?: string) => Promise<Notebook[]>;
    get: (id: string) => Promise<Notebook | null>;
    create: (input: CreateNotebookInput) => Promise<Notebook>;
    update: (id: string, input: { title?: string; course_id?: string | null; source_document_id?: string | null }) => Promise<Notebook>;
    delete: (id: string) => Promise<void>;
    listPages: (notebookId: string) => Promise<NotebookPage[]>;
    addPage: (notebookId: string, title?: string) => Promise<NotebookPage>;
    updatePage: (id: string, input: {
      title?: string;
      content?: string;
      page_size?: string;
      background?: string;
      canvas_height?: number;
      scroll_offset_y?: number;
      grid_cols?: number;
      grid_rows?: number;
      bg_size?: number;
    }) => Promise<NotebookPage>;
    deletePage: (id: string) => Promise<void>;
    reorderPages: (notebookId: string, pageIds: string[]) => Promise<void>;
    listStrokes: (pageId: string) => Promise<PageStroke[]>;
    saveStrokes: (pageId: string, strokes: PageStroke[]) => Promise<void>;
    exportMarkdown: (id: string) => Promise<string>;
    preparePdfImport: (documentId: string) => Promise<PdfNotebookImportPrepareResult>;
    preparePdfImportFromFile: () => Promise<PdfNotebookImportPrepareFileResult>;
    saveImportAsset: (notebookId: string, pageNum: number, data: Uint8Array, ext?: string, prefix?: string) => Promise<string>;
    forCourse: (courseId: string) => Promise<Notebook>;
    findPdfPage: (documentId: string) => Promise<{ notebookId: string; pageId: string } | null>;
    preparePdfPageImport: (documentId: string) => Promise<PdfNotebookImportPrepareResult>;
    cancelPdfPageImport: (notebookId: string, pageId: string, assetPrefix?: string) => Promise<void>;
    finalizePdfImport: (input: PdfNotebookImportFinalizeInput) => Promise<Notebook>;
    cancelPdfImport: (notebookId: string) => Promise<void>;
  };
  sessions: {
    list: () => Promise<StudySession[]>;
    active: () => Promise<StudySession | null>;
    start: (input: StartSessionInput) => Promise<StudySession>;
    stop: (id: string) => Promise<StudySession>;
    pause: (id: string) => Promise<StudySession>;
    resume: (id: string) => Promise<StudySession>;
  };
}

declare global {
  interface Window {
    api: IpcApi;
  }
}
