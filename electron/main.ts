import { app, BrowserWindow, ipcMain, dialog, shell, protocol, net, session, type IpcMainInvokeEvent } from 'electron';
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
import { assertSafeId, friendlyError, isBlockedCourseRoot, isSafeExternalUrl } from './infrastructure/security/validate.js';
import { IPC_CHANNELS } from '../shared/ipc.js';
import type { AppSettings, CreateCourseInput, CreateNoteInput, CreateNoteLinkInput, CreateNotebookInput, CreateTaskInput, DocumentFilters, DocumentReadingState, PdfNotebookImportFinalizeInput, StartSessionInput, UpdateCourseInput, UpdateNoteInput, UpdateTaskInput } from '../shared/types.js';
import type { AnnotationSaveInput } from '../shared/ipc.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Use Wayland natively when the session is Wayland: only then does Chromium receive touchpad pinch gestures.
app.commandLine.appendSwitch('ozone-platform-hint', 'auto');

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
      corsEnabled: true,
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
  logger.info('Starting ControlDesk', { version: app.getVersion() });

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
  const notebookAssetsDir = path.join(userDataPath, 'notebook-assets');
  backup = new BackupService(db, backupDir, courses, documents, tasks, tags, annotations, bookmarks, pageNotes, readingState, notes, notebooks, sessions, notebookAssetsDir);
  courseImport = new CourseImportService(courses, indexing);
  fileWatcher = new FileWatcherService(courses, documents, pending, getMainWindow);
  pdfExport = new PdfExportService(documents, annotations);
  notebookAssets = new NotebookAssetService(notebookAssetsDir);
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
    title: "ControlDesk",
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      webviewTag: false,
    },
  });

  // Never let Chromium zoom the whole app on pinch; the notebook canvas handles its own zoom.
  mainWindow.webContents.setVisualZoomLevelLimits(1, 1).catch(() => {});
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

/** Only pages loaded from this app itself may call IPC (not remote content or injected frames). */
const APP_FILE_PREFIX = pathToFileURL(path.join(__dirname, '../../dist')).href;
const DEV_ORIGIN = 'http://localhost:5173';

function isTrustedUrl(url: string): boolean {
  return isDev ? url.startsWith(DEV_ORIGIN) : url.startsWith(APP_FILE_PREFIX);
}

function isTrustedSender(event: IpcMainInvokeEvent): boolean {
  const url = event.senderFrame?.url ?? event.sender.getURL();
  return isTrustedUrl(url);
}

/** Files the user picked through a native dialog this run; the only arbitrary paths the renderer may read. */
const userSelectedPdfPaths = new Set<string>();

/**
 * The renderer (origin `null` when loaded from file://, or the Vite dev origin) fetches PDFs and
 * notebook images from the custom protocol. Allow exactly those origins, nobody else.
 */
function withCors(request: Request, response: Response): Response {
  const origin = request.headers.get('origin');
  const allowed = origin === 'null' || origin === DEV_ORIGIN;
  if (!allowed || !origin) return response;
  const headers = new Headers(response.headers);
  headers.set('Access-Control-Allow-Origin', origin);
  headers.set('Vary', 'Origin');
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

function validateCourseRoot(raw: string): string {
  const dir = expandPath(raw);
  let stat: fs.Stats;
  try {
    stat = fs.statSync(dir);
  } catch {
    throw new Error(`Folder not found: ${dir}`);
  }
  if (!stat.isDirectory()) throw new Error('The selected path is not a folder.');
  if (isBlockedCourseRoot(dir)) throw new Error('System folders cannot be used as a course folder.');
  return dir;
}

type IpcHandler = (event: IpcMainInvokeEvent, ...args: any[]) => unknown;

function handle(channel: string, fn: IpcHandler): void {
  ipcMain.handle(channel, async (event, ...args) => {
    if (!isTrustedSender(event)) {
      logger.error('Rejected IPC from untrusted sender', { channel, url: event.senderFrame?.url });
      throw new Error('Request not allowed');
    }
    try {
      return await fn(event, ...args);
    } catch (err) {
      throw friendlyError(err);
    }
  });
}

function registerIpcHandlers(): void {
  handle(IPC_CHANNELS.COURSES_LIST, () => courses.list());
  handle(IPC_CHANNELS.COURSES_GET, (_, id: string) => courses.getById(id));
  handle(IPC_CHANNELS.COURSES_CREATE, async (_, input: CreateCourseInput) => {
    const resolved = {
      ...input,
      root_directory: input.root_directory ? validateCourseRoot(input.root_directory) : undefined,
    };
    const course = courses.create(resolved);
    notebooks.ensureCourseNotebook(course.id, course.name);
    if (resolved.root_directory) {
      void indexing.indexCourse(course.id).then(() => fileWatcher.refresh());
    }
    return course;
  });
  handle(IPC_CHANNELS.COURSES_UPDATE, async (_, id: string, input: UpdateCourseInput) => {
    const resolved = {
      ...input,
      root_directory: input.root_directory !== undefined
        ? (input.root_directory ? validateCourseRoot(input.root_directory) : null)
        : undefined,
    };
    const course = courses.update(id, resolved);
    if (resolved.root_directory) {
      void indexing.indexCourse(id).then(() => fileWatcher.refresh());
    }
    return course;
  });
  handle(IPC_CHANNELS.COURSES_DELETE, (_, id: string) => {
    const result = courses.delete(id);
    fileWatcher.refresh();
    return result;
  });
  handle(IPC_CHANNELS.COURSES_RESCAN, async (_, id: string) => {
    await indexing.indexCourse(id);
  });
  handle(IPC_CHANNELS.COURSES_SELECT_DIRECTORY, async () => {
    const result = await dialog.showOpenDialog(mainWindow!, {
      properties: ['openDirectory'],
      title: 'Select Course Directory',
    });
    return result.canceled ? null : result.filePaths[0];
  });
  handle(IPC_CHANNELS.COURSES_IMPORT_FROM_PARENT, async (_, parentDir?: string) => {
    let dir = parentDir ? validateCourseRoot(parentDir) : undefined;
    if (!dir) {
      const result = await dialog.showOpenDialog(mainWindow!, {
        properties: ['openDirectory'],
        title: 'Select Parent Folder (subfolders become courses)',
      });
      if (result.canceled || !result.filePaths[0]) return { created: [], skipped: [] };
      dir = validateCourseRoot(result.filePaths[0]);
    }
    const result = courseImport.importFromParent(dir);
    ensureCourseNotebooks();
    fileWatcher.refresh();
    return result;
  });

  handle(IPC_CHANNELS.DOCUMENTS_LIST, (_, filters?: DocumentFilters) => documents.list(filters));
  handle(IPC_CHANNELS.DOCUMENTS_GET, (_, id: string) => documents.getById(id));
  handle(IPC_CHANNELS.DOCUMENTS_OPEN, async (_, id: string) => documentOpener.open(id));
  handle(IPC_CHANNELS.DOCUMENTS_OPEN_EXTERNAL, async (_, id: string) => documentOpener.openExternal(id));
  handle(IPC_CHANNELS.DOCUMENTS_OPEN_DIRECTORY, async (_, courseId: string) => {
    const course = courses.getById(courseId);
    if (!course?.root_directory) throw new Error('No directory registered');
    await documentOpener.openDirectory(course.root_directory);
  });
  handle(IPC_CHANNELS.DOCUMENTS_LOCATE, async (_, id: string) => {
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
  handle(IPC_CHANNELS.DOCUMENTS_RECENT_BY_COURSE, (_, courseId: string, limit = 5) =>
    documents.getRecentByCourse(courseId, limit),
  );

  handle(IPC_CHANNELS.PDF_LOAD, (_, documentId: string) => {
    const doc = documents.getById(documentId);
    if (!doc || doc.is_missing || !fs.existsSync(doc.path)) {
      throw new Error('PDF not available');
    }
    return fs.readFileSync(doc.path);
  });
  handle(IPC_CHANNELS.PDF_LOAD_FILE, (_, filePath: string) => {
    if (typeof filePath !== 'string') throw new Error('Invalid file');
    let real: string;
    try {
      real = fs.realpathSync(filePath);
    } catch {
      throw new Error('File not found');
    }
    // Only files the user chose in the native dialog may be read this way.
    if (!userSelectedPdfPaths.has(real) || path.extname(real).toLowerCase() !== '.pdf') {
      throw new Error('This file was not selected by you.');
    }
    return fs.readFileSync(real);
  });
  handle(IPC_CHANNELS.PDF_GET_URL, (_, documentId: string) => {
    const doc = documents.getById(documentId);
    if (!doc || doc.is_missing || !fs.existsSync(doc.path)) {
      throw new Error('PDF not available');
    }
    return `mastersos://pdf/${encodeURIComponent(documentId)}`;
  });
  handle(IPC_CHANNELS.PDF_DOCUMENT_INFO, (_, documentId: string) => {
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
  handle(IPC_CHANNELS.PDF_WORKSPACE_GET, () => {
    const raw = settings.get().pdf_workspace;
    if (!raw) return null;
    try {
      return JSON.parse(raw) as import('../shared/types.js').PdfWorkspaceState;
    } catch {
      return null;
    }
  });
  handle(IPC_CHANNELS.PDF_WORKSPACE_SAVE, (_, state: import('../shared/types.js').PdfWorkspaceState) => {
    settings.update({ pdf_workspace: JSON.stringify(state) });
  });
  handle(IPC_CHANNELS.PDF_READING_STATE_GET, (_, documentId: string) =>
    readingState.get(documentId),
  );
  handle(IPC_CHANNELS.PDF_READING_STATE_SAVE, (_, state: Omit<DocumentReadingState, 'updated_at'>) =>
    readingState.upsert(state),
  );
  handle(IPC_CHANNELS.PDF_ANNOTATIONS_LIST, (_, documentId: string) =>
    annotations.listByDocument(documentId),
  );
  handle(IPC_CHANNELS.PDF_ANNOTATIONS_SAVE, (_, documentId: string, items: AnnotationSaveInput[]) => {
    annotations.syncDocument(documentId, items);
  });
  handle(IPC_CHANNELS.PDF_ANNOTATIONS_DELETE, (_, id: string) => annotations.delete(id));
  handle(IPC_CHANNELS.PDF_BOOKMARKS_LIST, (_, documentId: string) =>
    bookmarks.listByDocument(documentId),
  );
  handle(IPC_CHANNELS.PDF_BOOKMARKS_CREATE, (_, documentId: string, page: number, title: string, note?: string) =>
    bookmarks.create(documentId, page, title, note),
  );
  handle(IPC_CHANNELS.PDF_BOOKMARKS_DELETE, (_, id: string) => bookmarks.delete(id));
  handle(IPC_CHANNELS.PDF_PAGE_NOTE_GET, (_, documentId: string, page: number) =>
    pageNotes.get(documentId, page),
  );
  handle(IPC_CHANNELS.PDF_PAGE_NOTE_SAVE, (_, documentId: string, page: number, content: string) =>
    pageNotes.upsert(documentId, page, content),
  );
  handle(IPC_CHANNELS.PDF_EXPORT, async (_, documentId: string) => {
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

  handle(IPC_CHANNELS.TASKS_LIST, (_, filter?: string) => tasks.list(filter));
  handle(IPC_CHANNELS.TASKS_CREATE, (_, input: CreateTaskInput) => tasks.create(input));
  handle(IPC_CHANNELS.TASKS_UPDATE, (_, id: string, input: UpdateTaskInput) => tasks.update(id, input));
  handle(IPC_CHANNELS.TASKS_DELETE, (_, id: string) => tasks.delete(id));
  handle(IPC_CHANNELS.TASKS_COMPLETE, (_, id: string) => tasks.update(id, { status: 'completed' }));

  handle(IPC_CHANNELS.SEARCH_QUERY, (_, q: string) => search.query(q));

  handle(IPC_CHANNELS.DASHBOARD_GET, () => dashboard.get());

  handle(IPC_CHANNELS.SETTINGS_GET, () => settings.get());
  handle(IPC_CHANNELS.SETTINGS_UPDATE, (_, partial: Partial<AppSettings>) => settings.update(partial));
  handle(IPC_CHANNELS.SETTINGS_BACKUP, () => backup.backup());
  handle(IPC_CHANNELS.SETTINGS_EXPORT, () => backup.export());

  handle(IPC_CHANNELS.INDEX_CANCEL, (_, courseId: string) => indexing.cancel(courseId));

  handle(IPC_CHANNELS.PENDING_FILES_LIST, () => pending.list());
  handle(IPC_CHANNELS.PENDING_FILES_ADD, async (_, id: string) => {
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
  handle(IPC_CHANNELS.PENDING_FILES_IGNORE, (_, id: string) => pending.remove(id));

  handle(IPC_CHANNELS.TAGS_LIST, () => tags.list());
  handle(IPC_CHANNELS.TAGS_CREATE, (_, name: string, color?: string) => tags.create(name, color));
  handle(IPC_CHANNELS.TAGS_LIST_FOR_DOCUMENT, (_, documentId: string) => tags.listForDocument(documentId));
  handle(IPC_CHANNELS.TAGS_SET_FOR_DOCUMENT, (_, documentId: string, tagIds: string[]) => {
    tags.setForDocument(documentId, tagIds);
  });

  handle(IPC_CHANNELS.APP_GET_VERSION, () => app.getVersion());

  handle(IPC_CHANNELS.NOTES_LIST, (_, courseId?: string) => notes.list(courseId));
  handle(IPC_CHANNELS.NOTES_GET, (_, id: string) => notes.getById(id));
  handle(IPC_CHANNELS.NOTES_CREATE, (_, input: CreateNoteInput) => notes.create(input));
  handle(IPC_CHANNELS.NOTES_UPDATE, (_, id: string, input: UpdateNoteInput) => notes.update(id, input));
  handle(IPC_CHANNELS.NOTES_DELETE, (_, id: string) => notes.delete(id));
  handle(IPC_CHANNELS.NOTES_EXPORT, async (_, id: string) => {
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
  handle(IPC_CHANNELS.NOTES_LINKS_LIST, (_, noteId: string) => noteLinks.listByNote(noteId));
  handle(IPC_CHANNELS.NOTES_LINKS_CREATE, (_, input: CreateNoteLinkInput) => noteLinks.create(input));
  handle(IPC_CHANNELS.NOTES_LINKS_DELETE, (_, id: string) => noteLinks.delete(id));
  handle(IPC_CHANNELS.NOTES_BACKLINKS, (_, targetType: string, targetId: string) =>
    noteLinks.listBacklinks(targetType, targetId),
  );
  handle(IPC_CHANNELS.NOTES_STROKES_LIST, (_, noteId: string) => notes.listStrokes(noteId));
  handle(IPC_CHANNELS.NOTES_STROKES_SAVE, (_, noteId: string, strokes: import('../shared/types.js').PageStroke[]) => {
    notes.syncStrokes(noteId, strokes);
  });

  handle(IPC_CHANNELS.NOTEBOOKS_LIST, (_, courseId?: string) => notebooks.list(courseId));
  handle(IPC_CHANNELS.NOTEBOOKS_GET, (_, id: string) => notebooks.getById(id));
  handle(IPC_CHANNELS.NOTEBOOKS_CREATE, (_, input: CreateNotebookInput) => notebooks.create(input));
  handle(IPC_CHANNELS.NOTEBOOKS_UPDATE, (_, id: string, input: {
    title?: string;
    course_id?: string | null;
    source_document_id?: string | null;
  }) => notebooks.update(id, input));
  handle(IPC_CHANNELS.NOTEBOOKS_DELETE, (_, id: string) => {
    notebooks.delete(id);
    notebookAssets.deleteNotebookAssets(id);
  });
  handle(IPC_CHANNELS.NOTEBOOKS_PAGES, (_, notebookId: string) => notebooks.listPages(notebookId));
  handle(IPC_CHANNELS.NOTEBOOKS_PAGE_ADD, (_, notebookId: string, title?: string) => notebooks.addPage(notebookId, title));
  handle(IPC_CHANNELS.NOTEBOOKS_PAGE_UPDATE, (_, id: string, input: {
    title?: string;
    content?: string;
    page_size?: string;
    background?: string;
    canvas_height?: number;
    scroll_offset_y?: number;
    grid_cols?: number;
    grid_rows?: number;
    bg_size?: number;
  }) => notebooks.updatePage(id, input));
  handle(IPC_CHANNELS.NOTEBOOKS_PAGE_DELETE, (_, id: string) => notebooks.deletePage(id));
  handle(IPC_CHANNELS.NOTEBOOKS_PAGES_REORDER, (_, notebookId: string, pageIds: string[]) => {
    notebooks.reorderPages(notebookId, pageIds);
  });
  handle(IPC_CHANNELS.NOTEBOOKS_STROKES_LIST, (_, pageId: string) => notebooks.listStrokes(pageId));
  handle(IPC_CHANNELS.NOTEBOOKS_STROKES_SAVE, (_, pageId: string, strokes: import('../shared/types.js').PageStroke[]) => {
    notebooks.syncStrokes(pageId, strokes);
  });
  handle(IPC_CHANNELS.NOTEBOOKS_IMPORT_PREPARE, (_, documentId: string) => {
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
  handle(IPC_CHANNELS.NOTEBOOKS_IMPORT_PREPARE_FILE, async () => {
    const result = await dialog.showOpenDialog(mainWindow!, {
      title: 'Import PDF as Notebook',
      properties: ['openFile'],
      filters: [{ name: 'PDF', extensions: ['pdf'] }],
    });
    if (result.canceled || !result.filePaths[0]) throw new Error('Cancelled');
    const filePath = result.filePaths[0];
    try { userSelectedPdfPaths.add(fs.realpathSync(filePath)); } catch { throw new Error('File not found'); }
    const title = path.basename(filePath, path.extname(filePath));
    const nb = notebooks.create({ title });
    const page = notebooks.listPages(nb.id)[0];
    if (!page) throw new Error('Failed to create notebook page');
    notebooks.preparePdfImport(nb.id, page.id, null, title);
    return { notebookId: nb.id, pageId: page.id, title, filePath };
  });
  handle(IPC_CHANNELS.NOTEBOOKS_IMPORT_SAVE_ASSET, (
    _,
    notebookId: string,
    pageNum: number,
    data: Uint8Array,
    ext = 'webp',
    prefix?: string,
  ) => {
    const filename = notebookAssets.savePageImage(notebookId, pageNum, data, ext, prefix);
    return notebookAssets.assetUrl(notebookId, filename);
  });
  handle(IPC_CHANNELS.NOTEBOOKS_IMPORT_FINALIZE, (_, input: PdfNotebookImportFinalizeInput) => {
    notebooks.finalizePdfImport(input.pageId, input.canvasHeight, input.strokes, input.grid);
    return notebooks.getById(input.notebookId);
  });
  handle(IPC_CHANNELS.NOTEBOOKS_IMPORT_CANCEL, (_, notebookId: string) => {
    assertSafeId(notebookId, 'notebook id');
    notebooks.delete(notebookId);
    notebookAssets.deleteNotebookAssets(notebookId);
  });
  handle(IPC_CHANNELS.NOTEBOOKS_FOR_COURSE, (_, courseId: string) => {
    assertSafeId(courseId, 'course id');
    const course = courses.getById(courseId);
    if (!course) throw new Error('Course not found');
    return notebooks.ensureCourseNotebook(course.id, course.name);
  });
  handle(IPC_CHANNELS.NOTEBOOKS_PDF_PAGE_LOOKUP, (_, documentId: string) => {
    assertSafeId(documentId, 'document id');
    const page = notebooks.findPageBySourceDocument(documentId);
    return page ? { notebookId: page.notebook_id, pageId: page.id } : null;
  });
  handle(IPC_CHANNELS.NOTEBOOKS_IMPORT_PREPARE_COURSE_PAGE, (_, documentId: string) => {
    assertSafeId(documentId, 'document id');
    const doc = documents.getById(documentId);
    if (!doc || doc.is_missing || !fs.existsSync(doc.path)) throw new Error('PDF not available');
    const course = courses.getById(doc.course_id);
    if (!course) throw new Error('Course not found');
    const nb = notebooks.ensureCourseNotebook(course.id, course.name);
    const title = doc.filename.replace(/\.pdf$/i, '');
    const page = notebooks.addPdfPage(nb.id, title, documentId);
    return { notebookId: nb.id, pageId: page.id, title, pageOnly: true, assetPrefix: page.id.replace(/-/g, '').slice(0, 12) };
  });
  handle(IPC_CHANNELS.NOTEBOOKS_IMPORT_CANCEL_PAGE, (_, notebookId: string, pageId: string, assetPrefix?: string) => {
    assertSafeId(notebookId, 'notebook id');
    assertSafeId(pageId, 'page id');
    notebooks.removePage(pageId);
    if (assetPrefix) notebookAssets.deletePrefixedAssets(notebookId, assetPrefix);
  });
  handle(IPC_CHANNELS.NOTEBOOKS_EXPORT, async (_, id: string) => {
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

  handle(IPC_CHANNELS.SESSIONS_LIST, () => sessions.list());
  handle(IPC_CHANNELS.SESSIONS_ACTIVE, () => sessions.getActive());
  handle(IPC_CHANNELS.SESSIONS_START, (_, input: StartSessionInput) => sessions.start(input));
  handle(IPC_CHANNELS.SESSIONS_STOP, (_, id: string) => sessions.stop(id));
  handle(IPC_CHANNELS.SESSIONS_PAUSE, (_, id: string) => sessions.pause(id));
  handle(IPC_CHANNELS.SESSIONS_RESUME, (_, id: string) => sessions.resume(id));
}

/** Make sure every course owns its default notebook (covers courses created before this existed). */
function ensureCourseNotebooks(): void {
  for (const course of courses.list()) {
    try {
      notebooks.ensureCourseNotebook(course.id, course.name);
    } catch (err) {
      logger.error('Could not create course notebook', { course: course.id, error: err instanceof Error ? err.message : String(err) });
    }
  }
}

/** Re-index every course folder on startup so files added/removed while the app was closed show up. */
async function rescanAllCourses(): Promise<void> {
  for (const course of courses.list()) {
    if (!course.root_directory) continue;
    try {
      await indexing.indexCourse(course.id);
    } catch (err) {
      logger.error('Startup rescan failed', { course: course.id, error: err instanceof Error ? err.message : String(err) });
    }
  }
}

app.whenReady().then(() => {
  // Deny every permission request except clipboard access the notebook editor needs.
  const allowedPermissions = new Set(['clipboard-read', 'clipboard-sanitized-write']);
  session.defaultSession.setPermissionRequestHandler((_wc, permission, callback) => callback(allowedPermissions.has(permission)));
  session.defaultSession.setPermissionCheckHandler((_wc, permission) => allowedPermissions.has(permission));

  try {
    initServices();
    protocol.handle('mastersos', async (request) => {
      const url = new URL(request.url);
      const reply = (res: Response | Promise<Response>) => Promise.resolve(res).then(r => withCors(request, r));
      if (url.hostname === 'pdf') {
        const documentId = decodeURIComponent(url.pathname.replace(/^\//, ''));
        const doc = documents.getById(documentId);
        if (!doc || doc.is_missing || !fs.existsSync(doc.path)) {
          return reply(new Response('Not found', { status: 404 }));
        }
        return reply(net.fetch(pathToFileURL(doc.path).href));
      }
      if (url.hostname === 'asset') {
        const parts = url.pathname.split('/').filter(Boolean);
        const notebookId = decodeURIComponent(parts[0] ?? '');
        const filename = decodeURIComponent(parts[1] ?? '');
        const filePath = notebookAssets.resolveAssetPath(notebookId, filename);
        if (!filePath) return reply(new Response('Not found', { status: 404 }));
        return reply(net.fetch(pathToFileURL(filePath).href));
      }
      return reply(new Response('Not found', { status: 404 }));
    });
    ensureCourseNotebooks();
    registerIpcHandlers();
    createWindow();
    fileWatcher.start();
    void rescanAllCourses();
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    logger.error('Failed to start application', { error: message });
    dialog.showErrorBox(
      "ControlDesk — Startup Failed",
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
  // Never open new Electron windows; hand safe web links to the OS browser, drop everything else.
  contents.setWindowOpenHandler(({ url }) => {
    if (isSafeExternalUrl(url)) void shell.openExternal(url);
    return { action: 'deny' };
  });

  // The app window must never navigate away from the app itself.
  contents.on('will-navigate', (event, url) => {
    if (isTrustedUrl(url)) return;
    event.preventDefault();
    if (isSafeExternalUrl(url)) void shell.openExternal(url);
  });

  contents.on('will-attach-webview', event => event.preventDefault());
});
