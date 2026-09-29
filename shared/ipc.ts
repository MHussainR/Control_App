import type {
  AppSettings,
  CreateCourseInput,
  CreateTaskInput,
  DashboardData,
  Document,
  DocumentFilters,
  DocumentWithCourse,
  ExportData,
  IndexProgress,
  PendingFile,
  SearchResult,
  Task,
  TaskWithCourse,
  UpdateCourseInput,
  UpdateTaskInput,
  Course,
  CourseWithStats,
  Tag,
} from './types';

export const IPC_CHANNELS = {
  // Courses
  COURSES_LIST: 'courses:list',
  COURSES_GET: 'courses:get',
  COURSES_CREATE: 'courses:create',
  COURSES_UPDATE: 'courses:update',
  COURSES_DELETE: 'courses:delete',
  COURSES_RESCAN: 'courses:rescan',
  COURSES_SELECT_DIRECTORY: 'courses:selectDirectory',

  // Documents
  DOCUMENTS_LIST: 'documents:list',
  DOCUMENTS_GET: 'documents:get',
  DOCUMENTS_OPEN: 'documents:open',
  DOCUMENTS_OPEN_DIRECTORY: 'documents:openDirectory',
  DOCUMENTS_LOCATE: 'documents:locate',
  DOCUMENTS_RECENT_BY_COURSE: 'documents:recentByCourse',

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

  // App
  APP_GET_VERSION: 'app:getVersion',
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
  };
  documents: {
    list: (filters?: DocumentFilters) => Promise<DocumentWithCourse[]>;
    get: (id: string) => Promise<DocumentWithCourse | null>;
    open: (id: string) => Promise<void>;
    openDirectory: (courseId: string) => Promise<void>;
    locate: (id: string) => Promise<Document>;
    recentByCourse: (courseId: string, limit?: number) => Promise<DocumentWithCourse[]>;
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
  };
  index: {
    cancel: (courseId: string) => Promise<void>;
    onProgress: (callback: (progress: IndexProgress) => void) => () => void;
  };
  app: {
    getVersion: () => Promise<string>;
  };
}

declare global {
  interface Window {
    api: IpcApi;
  }
}
