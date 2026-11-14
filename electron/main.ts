import { app, BrowserWindow, ipcMain, dialog, shell, protocol, net } from 'electron';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { AppDatabase } from './infrastructure/database/Database.js';
import { CourseRepository } from './infrastructure/database/repositories/CourseRepository.js';
import { DocumentRepository } from './infrastructure/database/repositories/DocumentRepository.js';
import { TaskRepository } from './infrastructure/database/repositories/TaskRepository.js';
import { SettingsRepository } from './infrastructure/database/repositories/SettingsRepository.js';
import { PendingFileRepository } from './infrastructure/database/repositories/PendingFileRepository.js';
import { TagRepository } from './infrastructure/database/repositories/TagRepository.js';
import { ReadingStateRepository } from './infrastructure/database/repositories/ReadingStateRepository.js';
import { AnnotationRepository } from './infrastructure/database/repositories/AnnotationRepository.js';
import { BookmarkRepository } from './infrastructure/database/repositories/BookmarkRepository.js';
import { PageNoteRepository } from './infrastructure/database/repositories/PageNoteRepository.js';
import { PdfExportService } from './application/pdf/PdfExportService.js';
import { NotebookAssetService } from './application/notebooks/NotebookAssetService.js';
import { NoteRepository } from './infrastructure/database/repositories/NoteRepository.js';
import { NotebookRepository } from './infrastructure/database/repositories/NotebookRepository.js';
import { NoteLinkRepository } from './infrastructure/database/repositories/NoteLinkRepository.js';
import { StudySessionRepository } from './infrastructure/database/repositories/StudySessionRepository.js';
import { IndexingService } from './application/indexing/IndexingService.js';
import { SearchService } from './application/search/SearchService.js';
import { DocumentOpener } from './application/documents/DocumentOpener.js';
import { DashboardService } from './application/dashboard/DashboardService.js';
import { BackupService } from './application/backup/BackupService.js';
import { CourseImportService } from './application/courses/CourseImportService.js';
import { FileWatcherService } from './infrastructure/watcher/FileWatcherService.js';
import { initLogger, logger } from './infrastructure/logging/logger.js';
import { expandPath } from './infrastructure/filesystem/pathUtils.js';
import fs from 'fs';
import { IPC_CHANNELS } from '../shared/ipc.js';
import type { AppSettings, CreateCourseInput, CreateNoteInput, CreateNoteLinkInput, CreateNotebookInput, CreateTaskInput, DocumentFilters, DocumentReadingState, PdfNotebookImportFinalizeInput, StartSessionInput, UpdateCourseInput, UpdateNoteInput, UpdateTaskInput } from '../shared/types.js';
import type { AnnotationSaveInput } from '../shared/ipc.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let mainWindow: BrowserWindow | null = null;
let db: AppDatabase;
let courses: CourseRepository;
let documents: DocumentRepository;
let tasks: TaskRepository;
let settings: SettingsRepository;
let pending: PendingFileRepository;
let tags: TagRepository;
let indexing: IndexingService;
let search: SearchService;
let documentOpener: DocumentOpener;
let dashboard: DashboardService;
let backup: BackupService;
let fileWatcher: FileWatcherService;
let readingState: ReadingStateRepository;
let annotations: AnnotationRepository;
let bookmarks: BookmarkRepository;
let pageNotes: PageNoteRepository;
let pdfExport: PdfExportService;
let courseImport: CourseImportService;
let notes: NoteRepository;
let notebooks: NotebookRepository;
let noteLinks: NoteLinkRepository;
let sessions: StudySessionRepository;
let notebookAssets: NotebookAssetService;

const isDev = !app.isPackaged;

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'mastersos',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      bypassCSP: true,
      stream: true,
    },
  },
]);

function getMainWindow(): BrowserWindow | null {
  return mainWindow;
}

function initServices(): void {
  const userDataPath = app.getPath('userData');
  const dbPath = path.join(userDataPath, 'masters-os.sqlite');
  const logDir = path.join(userDataPath, 'logs');
  const backupDir = path.join(userDataPath, 'backups');

  initLogger(logDir);
  logger.info('Starting Master\'s OS', { version: app.getVersion() });

  db = new AppDatabase(dbPath);
  courses = new CourseRepository(db.connection);
  documents = new DocumentRepository(db.connection);
  tasks = new TaskRepository(db.connection);
  settings = new SettingsRepository(db.connection);
  pending = new PendingFileRepository(db.connection);
  tags = new TagRepository(db.connection);

  readingState = new ReadingStateRepository(db.connection);
  annotations = new AnnotationRepository(db.connection);
  bookmarks = new BookmarkRepository(db.connection);
  pageNotes = new PageNoteRepository(db.connection);

  notes = new NoteRepository(db.connection);
  notebooks = new NotebookRepository(db.connection);
  noteLinks = new NoteLinkRepository(db.connection);
  sessions = new StudySessionRepository(db.connection);

  indexing = new IndexingService(courses, documents, getMainWindow);
  search = new SearchService(db.connection);
  documentOpener = new DocumentOpener(documents);
  dashboard = new DashboardService(courses, documents, tasks, pending, notes, sessions);
  backup = new BackupService(db, backupDir, courses, documents, tasks, tags, annotations, bookmarks, pageNotes, readingState, notes, notebooks, sessions);
  courseImport = new CourseImportService(courses, indexing);
  fileWatcher = new FileWatcherService(courses, documents, pending, getMainWindow);
  pdfExport = new PdfExportService(documents, annotations);
  notebookAssets = new NotebookAssetService(path.join(userDataPath, 'notebook-assets'));
}

function createWindow(): void {
  const appSettings = settings.get();

  mainWindow = new BrowserWindow({
    width: appSettings.window_width,
    height: appSettings.window_height,
    x: appSettings.window_x ?? undefined,
    y: appSettings.window_y ?? undefined,
    minWidth: 900,
    minHeight: 600,
    title: "Master's OS",
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, '../../dist/index.html'));
  }

  mainWindow.on('close', () => {
    if (mainWindow) {
      const bounds = mainWindow.getBounds();
      settings.update({
        window_width: bounds.width,
        window_height: bounds.height,
        window_x: bounds.x,
        window_y: bounds.y,
      });
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function registerIpcHandlers(): void {
  ipcMain.handle(IPC_CHANNELS.COURSES_LIST, () => courses.list());
  ipcMain.handle(IPC_CHANNELS.COURSES_GET, (_, id: string) => courses.getById(id));
  ipcMain.handle(IPC_CHANNELS.COURSES_CREATE, async (_, input: CreateCourseInput) => {
    const resolved = {
      ...input,
      root_directory: input.root_directory ? expandPath(input.root_directory) : undefined,
    };
    const course = courses.create(resolved);
    if (resolved.root_directory) {
      void indexing.indexCourse(course.id).then(() => fileWatcher.refresh());
    }
    return course;
  });
  ipcMain.handle(IPC_CHANNELS.COURSES_UPDATE, async (_, id: string, input: UpdateCourseInput) => {
    const resolved = {
      ...input,
      root_directory: input.root_directory !== undefined
        ? (input.root_directory ? expandPath(input.root_directory) : null)
        : undefined,
    };
    const course = courses.update(id, resolved);
    if (resolved.root_directory) {
      void indexing.indexCourse(id).then(() => fileWatcher.refresh());
    }
    return course;
  });
  ipcMain.handle(IPC_CHANNELS.COURSES_DELETE, (_, id: string) => {
    const result = courses.delete(id);
    fileWatcher.refresh();
    return result;
  });
  ipcMain.handle(IPC_CHANNELS.COURSES_RESCAN, async (_, id: string) => {
    await indexing.indexCourse(id);
  });
  ipcMain.handle(IPC_CHANNELS.COURSES_SELECT_DIRECTORY, async () => {
    const result = await dialog.showOpenDialog(mainWindow!, {
      properties: ['openDirectory'],
      title: 'Select Course Directory',
    });
    return result.canceled ? null : result.filePaths[0];
  });
  ipcMain.handle(IPC_CHANNELS.COURSES_IMPORT_FROM_PARENT, async (_, parentDir?: string) => {
    let dir = parentDir ? expandPath(parentDir) : undefined;
    if (!dir) {
      const result = await dialog.showOpenDialog(mainWindow!, {
        properties: ['openDirectory'],
        title: 'Select Parent Folder (subfolders become courses)',
      });
      if (result.canceled || !result.filePaths[0]) return { created: [], skipped: [] };
      dir = result.filePaths[0];
    }
    const result = courseImport.importFromParent(dir);
    fileWatcher.refresh();
    return result;
  });

  ipcMain.handle(IPC_CHANNELS.DOCUMENTS_LIST, (_, filters?: DocumentFilters) => documents.list(filters));
  ipcMain.handle(IPC_CHANNELS.DOCUMENTS_GET, (_, id: string) => documents.getById(id));
  ipcMain.handle(IPC_CHANNELS.DOCUMENTS_OPEN, async (_, id: string) => documentOpener.open(id));
  ipcMain.handle(IPC_CHANNELS.DOCUMENTS_OPEN_EXTERNAL, async (_, id: string) => documentOpener.openExternal(id));
  ipcMain.handle(IPC_CHANNELS.DOCUMENTS_OPEN_DIRECTORY, async (_, courseId: string) => {
    const course = courses.getById(courseId);
    if (!course?.root_directory) throw new Error('No directory registered');
    await documentOpener.openDirectory(course.root_directory);
  });
  ipcMain.handle(IPC_CHANNELS.DOCUMENTS_LOCATE, async (_, id: string) => {
    const doc = documents.getById(id);
    if (!doc) throw new Error('Document not found');

    const result = await dialog.showOpenDialog(mainWindow!, {
      properties: ['openFile'],
      title: `Locate: ${doc.filename}`,
    });
    if (result.canceled || !result.filePaths[0]) throw new Error('Cancelled');

    const newPath = result.filePaths[0];
    const stat = fs.statSync(newPath);
    return documents.updatePath(id, newPath, path.basename(newPath), {
      file_size: stat.size,
      modified_at: stat.mtime.toISOString(),
    });
  });
  ipcMain.handle(IPC_CHANNELS.DOCUMENTS_RECENT_BY_COURSE, (_, courseId: string, limit = 5) =>
    documents.getRecentByCourse(courseId, limit),
  );

  ipcMain.handle(IPC_CHANNELS.PDF_LOAD, (_, documentId: string) => {
    const doc = documents.getById(documentId);
    if (!doc || doc.is_missing || !fs.existsSync(doc.path)) {
      throw new Error('PDF not available');
    }
    return fs.readFileSync(doc.path);
  });
  ipcMain.handle(IPC_CHANNELS.PDF_LOAD_FILE, (_, filePath: string) => {
    if (!fs.existsSync(filePath)) throw new Error('File not found');
    return fs.readFileSync(filePath);
  });
  ipcMain.handle(IPC_CHANNELS.PDF_GET_URL, (_, documentId: string) => {
    const doc = documents.getById(documentId);
    if (!doc || doc.is_missing || !fs.existsSync(doc.path)) {
      throw new Error('PDF not available');
    }
    return `mastersos://pdf/${encodeURIComponent(documentId)}`;
  });
  ipcMain.handle(IPC_CHANNELS.PDF_DOCUMENT_INFO, (_, documentId: string) => {
    const doc = documents.getById(documentId);
    if (!doc) throw new Error('Document not found');
    const course = courses.getById(doc.course_id);
    const anns = annotations.listByDocument(documentId);
    const annotatedPages = new Set(anns.map(a => a.page));
    const courseDocs = documents.list({ course_id: doc.course_id });
    const courseTasks = tasks.list().filter(t => t.course_id === doc.course_id);
    return {
      document_id: doc.id,
      filename: doc.filename,
      path: doc.path,
      course_id: doc.course_id,
      course_name: course?.name ?? 'Unknown',
      course_code: course?.code ?? null,
      file_size: doc.file_size,
      modified_at: doc.modified_at,
      page_count: null,
      annotation_count: anns.length,
      annotated_page_count: annotatedPages.size,
      bookmark_count: bookmarks.listByDocument(documentId).length,
      page_note_count: pageNotes.listByDocument(documentId).length,
      document_count: courseDocs.length,
      task_count: courseTasks.filter(t => t.status !== 'completed').length,
    };
  });
  ipcMain.handle(IPC_CHANNELS.PDF_WORKSPACE_GET, () => {
    const raw = settings.get().pdf_workspace;
    if (!raw) return null;
    try {
      return JSON.parse(raw) as import('../shared/types.js').PdfWorkspaceState;
    } catch {
      return null;
    }
  });
  ipcMain.handle(IPC_CHANNELS.PDF_WORKSPACE_SAVE, (_, state: import('../shared/types.js').PdfWorkspaceState) => {
    settings.update({ pdf_workspace: JSON.stringify(state) });
  });
  ipcMain.handle(IPC_CHANNELS.PDF_READING_STATE_GET, (_, documentId: string) =>
    readingState.get(documentId),
  );
  ipcMain.handle(IPC_CHANNELS.PDF_READING_STATE_SAVE, (_, state: Omit<DocumentReadingState, 'updated_at'>) =>
    readingState.upsert(state),
  );
  ipcMain.handle(IPC_CHANNELS.PDF_ANNOTATIONS_LIST, (_, documentId: string) =>
    annotations.listByDocument(documentId),
  );
  ipcMain.handle(IPC_CHANNELS.PDF_ANNOTATIONS_SAVE, (_, documentId: string, items: AnnotationSaveInput[]) => {
    annotations.syncDocument(documentId, items);
  });
  ipcMain.handle(IPC_CHANNELS.PDF_ANNOTATIONS_DELETE, (_, id: string) => annotations.delete(id));
  ipcMain.handle(IPC_CHANNELS.PDF_BOOKMARKS_LIST, (_, documentId: string) =>
    bookmarks.listByDocument(documentId),
  );
  ipcMain.handle(IPC_CHANNELS.PDF_BOOKMARKS_CREATE, (_, documentId: string, page: number, title: string, note?: string) =>
    bookmarks.create(documentId, page, title, note),
  );
  ipcMain.handle(IPC_CHANNELS.PDF_BOOKMARKS_DELETE, (_, id: string) => bookmarks.delete(id));
  ipcMain.handle(IPC_CHANNELS.PDF_PAGE_NOTE_GET, (_, documentId: string, page: number) =>
    pageNotes.get(documentId, page),
  );
  ipcMain.handle(IPC_CHANNELS.PDF_PAGE_NOTE_SAVE, (_, documentId: string, page: number, content: string) =>
    pageNotes.upsert(documentId, page, content),
  );
  ipcMain.handle(IPC_CHANNELS.PDF_EXPORT, async (_, documentId: string) => {
    const doc = documents.getById(documentId);
    const defaultName = doc
      ? `${path.basename(doc.path, path.extname(doc.path))}_annotated.pdf`
      : 'document_annotated.pdf';
    const result = await dialog.showSaveDialog(mainWindow!, {
      title: 'Export Annotated PDF',
      defaultPath: defaultName,
      filters: [{ name: 'PDF', extensions: ['pdf'] }],
    });
    if (result.canceled || !result.filePath) throw new Error('Cancelled');
    return pdfExport.exportAnnotated(documentId, result.filePath);
  });

  ipcMain.handle(IPC_CHANNELS.TASKS_LIST, (_, filter?: string) => tasks.list(filter));
  ipcMain.handle(IPC_CHANNELS.TASKS_CREATE, (_, input: CreateTaskInput) => tasks.create(input));
  ipcMain.handle(IPC_CHANNELS.TASKS_UPDATE, (_, id: string, input: UpdateTaskInput) => tasks.update(id, input));
  ipcMain.handle(IPC_CHANNELS.TASKS_DELETE, (_, id: string) => tasks.delete(id));
  ipcMain.handle(IPC_CHANNELS.TASKS_COMPLETE, (_, id: string) => tasks.update(id, { status: 'completed' }));

  ipcMain.handle(IPC_CHANNELS.SEARCH_QUERY, (_, q: string) => search.query(q));

  ipcMain.handle(IPC_CHANNELS.DASHBOARD_GET, () => dashboard.get());

  ipcMain.handle(IPC_CHANNELS.SETTINGS_GET, () => settings.get());
  ipcMain.handle(IPC_CHANNELS.SETTINGS_UPDATE, (_, partial: Partial<AppSettings>) => settings.update(partial));
  ipcMain.handle(IPC_CHANNELS.SETTINGS_BACKUP, () => backup.backup());
  ipcMain.handle(IPC_CHANNELS.SETTINGS_EXPORT, () => backup.export());

  ipcMain.handle(IPC_CHANNELS.INDEX_CANCEL, (_, courseId: string) => indexing.cancel(courseId));

  ipcMain.handle(IPC_CHANNELS.PENDING_FILES_LIST, () => pending.list());
  ipcMain.handle(IPC_CHANNELS.PENDING_FILES_ADD, async (_, id: string) => {
    const pf = pending.list().find(p => p.id === id);
    if (!pf) return;

    try {
      const stat = await import('fs').then(fs => fs.promises.stat(pf.path));
      documents.upsert({
        course_id: pf.course_id,
        path: pf.path,
        filename: pf.filename,
        extension: path.extname(pf.path).toLowerCase() || null,
        file_size: stat.size,
        modified_at: stat.mtime.toISOString(),
        mime_type: null,
      });
      pending.remove(id);
    } catch (err) {
      throw new Error(`Unable to index file: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  });
  ipcMain.handle(IPC_CHANNELS.PENDING_FILES_IGNORE, (_, id: string) => pending.remove(id));

  ipcMain.handle(IPC_CHANNELS.TAGS_LIST, () => tags.list());
  ipcMain.handle(IPC_CHANNELS.TAGS_CREATE, (_, name: string, color?: string) => tags.create(name, color));
  ipcMain.handle(IPC_CHANNELS.TAGS_LIST_FOR_DOCUMENT, (_, documentId: string) => tags.listForDocument(documentId));
  ipcMain.handle(IPC_CHANNELS.TAGS_SET_FOR_DOCUMENT, (_, documentId: string, tagIds: string[]) => {
    tags.setForDocument(documentId, tagIds);
  });

  ipcMain.handle(IPC_CHANNELS.APP_GET_VERSION, () => app.getVersion());

  ipcMain.handle(IPC_CHANNELS.NOTES_LIST, (_, courseId?: string) => notes.list(courseId));
  ipcMain.handle(IPC_CHANNELS.NOTES_GET, (_, id: string) => notes.getById(id));
  ipcMain.handle(IPC_CHANNELS.NOTES_CREATE, (_, input: CreateNoteInput) => notes.create(input));
  ipcMain.handle(IPC_CHANNELS.NOTES_UPDATE, (_, id: string, input: UpdateNoteInput) => notes.update(id, input));
  ipcMain.handle(IPC_CHANNELS.NOTES_DELETE, (_, id: string) => notes.delete(id));
  ipcMain.handle(IPC_CHANNELS.NOTES_EXPORT, async (_, id: string) => {
    const note = notes.getById(id);
    if (!note) throw new Error('Note not found');
    const result = await dialog.showSaveDialog(mainWindow!, {
      title: 'Export Note',
      defaultPath: `${note.title.replace(/[^\w-]+/g, '_')}.md`,
      filters: [{ name: 'Markdown', extensions: ['md'] }],
    });
    if (result.canceled || !result.filePath) throw new Error('Cancelled');
    const strokes = notes.listStrokes(id);
    const ink = strokes.length
      ? `\n\n---\n\n## Handwriting (${strokes.length} strokes)\n\n\`\`\`json\n${JSON.stringify(strokes, null, 2)}\n\`\`\`\n`
      : '';
    fs.writeFileSync(result.filePath, `# ${note.title}\n\n${note.content}${ink}`);
    return result.filePath;
  });
  ipcMain.handle(IPC_CHANNELS.NOTES_LINKS_LIST, (_, noteId: string) => noteLinks.listByNote(noteId));
  ipcMain.handle(IPC_CHANNELS.NOTES_LINKS_CREATE, (_, input: CreateNoteLinkInput) => noteLinks.create(input));
  ipcMain.handle(IPC_CHANNELS.NOTES_LINKS_DELETE, (_, id: string) => noteLinks.delete(id));
  ipcMain.handle(IPC_CHANNELS.NOTES_BACKLINKS, (_, targetType: string, targetId: string) =>
    noteLinks.listBacklinks(targetType, targetId),
  );
  ipcMain.handle(IPC_CHANNELS.NOTES_STROKES_LIST, (_, noteId: string) => notes.listStrokes(noteId));
  ipcMain.handle(IPC_CHANNELS.NOTES_STROKES_SAVE, (_, noteId: string, strokes: import('../shared/types.js').PageStroke[]) => {
    notes.syncStrokes(noteId, strokes);
  });

  ipcMain.handle(IPC_CHANNELS.NOTEBOOKS_LIST, (_, courseId?: string) => notebooks.list(courseId));
  ipcMain.handle(IPC_CHANNELS.NOTEBOOKS_GET, (_, id: string) => notebooks.getById(id));
  ipcMain.handle(IPC_CHANNELS.NOTEBOOKS_CREATE, (_, input: CreateNotebookInput) => notebooks.create(input));
  ipcMain.handle(IPC_CHANNELS.NOTEBOOKS_UPDATE, (_, id: string, input: {
    title?: string;
    course_id?: string | null;
    source_document_id?: string | null;
  }) => notebooks.update(id, input));
  ipcMain.handle(IPC_CHANNELS.NOTEBOOKS_DELETE, (_, id: string) => {
    notebooks.delete(id);
    notebookAssets.deleteNotebookAssets(id);
  });
  ipcMain.handle(IPC_CHANNELS.NOTEBOOKS_PAGES, (_, notebookId: string) => notebooks.listPages(notebookId));
  ipcMain.handle(IPC_CHANNELS.NOTEBOOKS_PAGE_ADD, (_, notebookId: string, title?: string) => notebooks.addPage(notebookId, title));
  ipcMain.handle(IPC_CHANNELS.NOTEBOOKS_PAGE_UPDATE, (_, id: string, input: {
    title?: string;
    content?: string;
    page_size?: string;
    background?: string;
    canvas_height?: number;
    scroll_offset_y?: number;
  }) => notebooks.updatePage(id, input));
  ipcMain.handle(IPC_CHANNELS.NOTEBOOKS_PAGE_DELETE, (_, id: string) => notebooks.deletePage(id));
  ipcMain.handle(IPC_CHANNELS.NOTEBOOKS_PAGES_REORDER, (_, notebookId: string, pageIds: string[]) => {
    notebooks.reorderPages(notebookId, pageIds);
  });
  ipcMain.handle(IPC_CHANNELS.NOTEBOOKS_STROKES_LIST, (_, pageId: string) => notebooks.listStrokes(pageId));
  ipcMain.handle(IPC_CHANNELS.NOTEBOOKS_STROKES_SAVE, (_, pageId: string, strokes: import('../shared/types.js').PageStroke[]) => {
    notebooks.syncStrokes(pageId, strokes);
  });
  ipcMain.handle(IPC_CHANNELS.NOTEBOOKS_IMPORT_PREPARE, (_, documentId: string) => {
    const doc = documents.getById(documentId);
    if (!doc || doc.is_missing || !fs.existsSync(doc.path)) {
      throw new Error('PDF not available');
    }
    const title = doc.filename.replace(/\.pdf$/i, '');
    const nb = notebooks.create({ title, course_id: doc.course_id });
    const page = notebooks.listPages(nb.id)[0];
    if (!page) throw new Error('Failed to create notebook page');
    notebooks.preparePdfImport(nb.id, page.id, documentId, title);
    return { notebookId: nb.id, pageId: page.id, title };
  });
  ipcMain.handle(IPC_CHANNELS.NOTEBOOKS_IMPORT_PREPARE_FILE, async () => {
    const result = await dialog.showOpenDialog(mainWindow!, {
      title: 'Import PDF as Notebook',
      properties: ['openFile'],
      filters: [{ name: 'PDF', extensions: ['pdf'] }],
    });
    if (result.canceled || !result.filePaths[0]) throw new Error('Cancelled');
    const filePath = result.filePaths[0];
    const title = path.basename(filePath, path.extname(filePath));
    const nb = notebooks.create({ title });
    const page = notebooks.listPages(nb.id)[0];
    if (!page) throw new Error('Failed to create notebook page');
    notebooks.preparePdfImport(nb.id, page.id, null, title);
    return { notebookId: nb.id, pageId: page.id, title, filePath };
  });
  ipcMain.handle(IPC_CHANNELS.NOTEBOOKS_IMPORT_SAVE_ASSET, (
    _,
    notebookId: string,
    pageNum: number,
    data: Uint8Array,
    ext = 'webp',
  ) => {
    const filename = notebookAssets.savePageImage(notebookId, pageNum, data, ext);
    return notebookAssets.assetUrl(notebookId, filename);
  });
  ipcMain.handle(IPC_CHANNELS.NOTEBOOKS_IMPORT_FINALIZE, (_, input: PdfNotebookImportFinalizeInput) => {
    notebooks.finalizePdfImport(input.pageId, input.canvasHeight, input.strokes);
    return notebooks.getById(input.notebookId);
  });
  ipcMain.handle(IPC_CHANNELS.NOTEBOOKS_IMPORT_CANCEL, (_, notebookId: string) => {
    notebooks.delete(notebookId);
    notebookAssets.deleteNotebookAssets(notebookId);
  });
  ipcMain.handle(IPC_CHANNELS.NOTEBOOKS_EXPORT, async (_, id: string) => {
    const nb = notebooks.getById(id);
    if (!nb) throw new Error('Notebook not found');
    const pages = notebooks.listPages(id);
    const md = [`# ${nb.title}`, '', ...pages.map(p => {
      const strokes = notebooks.listStrokes(p.id);
      const ink = strokes.length ? `\n\nHandwriting: ${strokes.length} strokes\n\n\`\`\`json\n${JSON.stringify(strokes)}\n\`\`\`` : '';
      return `## ${p.title}\n\n${p.content}${ink}`;
    })].join('\n');
    const result = await dialog.showSaveDialog(mainWindow!, {
      title: 'Export Notebook',
      defaultPath: `${nb.title.replace(/[^\w-]+/g, '_')}.md`,
      filters: [{ name: 'Markdown', extensions: ['md'] }],
    });
    if (result.canceled || !result.filePath) throw new Error('Cancelled');
    fs.writeFileSync(result.filePath, md);
    return result.filePath;
  });

  ipcMain.handle(IPC_CHANNELS.SESSIONS_LIST, () => sessions.list());
  ipcMain.handle(IPC_CHANNELS.SESSIONS_ACTIVE, () => sessions.getActive());
  ipcMain.handle(IPC_CHANNELS.SESSIONS_START, (_, input: StartSessionInput) => sessions.start(input));
  ipcMain.handle(IPC_CHANNELS.SESSIONS_STOP, (_, id: string) => sessions.stop(id));
  ipcMain.handle(IPC_CHANNELS.SESSIONS_PAUSE, (_, id: string) => sessions.pause(id));
  ipcMain.handle(IPC_CHANNELS.SESSIONS_RESUME, (_, id: string) => sessions.resume(id));
}

app.whenReady().then(() => {
  try {
    initServices();
    protocol.handle('mastersos', (request) => {
      const url = new URL(request.url);
      if (url.hostname === 'pdf') {
        const documentId = decodeURIComponent(url.pathname.replace(/^\//, ''));
        const doc = documents.getById(documentId);
        if (!doc || doc.is_missing || !fs.existsSync(doc.path)) {
          return new Response('Not found', { status: 404 });
        }
        return net.fetch(pathToFileURL(doc.path).href);
      }
      if (url.hostname === 'asset') {
        const parts = url.pathname.split('/').filter(Boolean);
        const notebookId = decodeURIComponent(parts[0] ?? '');
        const filename = decodeURIComponent(parts[1] ?? '');
        const filePath = notebookAssets.resolveAssetPath(notebookId, filename);
        if (!filePath) return new Response('Not found', { status: 404 });
        return net.fetch(pathToFileURL(filePath).href);
      }
      return new Response('Not found', { status: 404 });
    });
    registerIpcHandlers();
    createWindow();
    fileWatcher.start();
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    logger.error('Failed to start application', { error: message });
    dialog.showErrorBox(
      "Master's OS — Startup Failed",
      `${message}\n\nIf this mentions NODE_MODULE_VERSION, run:\n  npm run rebuild:electron`,
    );
    app.quit();
    return;
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  try {
    fileWatcher?.stop();
    db?.close();
  } catch {
    // ignore shutdown errors
  }
  if (process.platform !== 'darwin') app.quit();
});

app.on('web-contents-created', (_, contents) => {
  contents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
});
