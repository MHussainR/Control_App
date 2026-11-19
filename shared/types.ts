export type TaskStatus = 'todo' | 'in_progress' | 'completed' | 'cancelled';
export type TaskPriority = 'low' | 'normal' | 'high' | 'urgent';
export type Theme = 'dark' | 'light' | 'system';
export type NavSection = 'dashboard' | 'courses' | 'tasks' | 'documents' | 'notes' | 'notebooks' | 'study' | 'search' | 'settings';

export interface Course {
  id: string;
  name: string;
  code: string | null;
  semester: string | null;
  description: string | null;
  color: string;
  icon: string | null;
  root_directory: string | null;
  created_at: string;
  updated_at: string;
  archived: boolean;
}

export interface CourseWithStats extends Course {
  document_count: number;
  task_count: number;
  open_task_count: number;
}

export interface Document {
  id: string;
  course_id: string;
  path: string;
  filename: string;
  extension: string | null;
  file_size: number;
  modified_at: string | null;
  created_at: string;
  mime_type: string | null;
  is_missing: boolean;
  last_indexed_at: string;
  last_opened_at: string | null;
}

export interface DocumentWithCourse extends Document {
  course_name: string;
}

export interface Task {
  id: string;
  course_id: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
  document_id: string | null;
  note_id: string | null;
  page: number | null;
}

export interface TaskWithCourse extends Task {
  course_name: string | null;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  created_at: string;
}

export interface AppSettings {
  theme: Theme;
  default_course_id: string | null;
  startup_behavior: 'dashboard' | 'last_section';
  sidebar_collapsed: boolean;
  last_nav_section: NavSection;
  last_course_id: string | null;
  restore_pdf_workspace: boolean;
  pdf_workspace: string | null;
  window_width: number;
  window_height: number;
  window_x: number | null;
  window_y: number | null;
}

export interface PdfWorkspaceState {
  tabs: { documentId: string; filename: string }[];
  activeDocumentId: string | null;
  savedAt: string;
}

export interface PdfDocumentInfo {
  document_id: string;
  filename: string;
  path: string;
  course_id: string;
  course_name: string;
  course_code: string | null;
  file_size: number;
  modified_at: string | null;
  page_count: number | null;
  annotation_count: number;
  annotated_page_count: number;
  bookmark_count: number;
  page_note_count: number;
  document_count: number;
  task_count: number;
}

export type PdfScrollMode = 'single' | 'continuous';

export interface SearchResult {
  id: string;
  type: 'document' | 'task' | 'course' | 'note' | 'notebook' | 'tag' | 'bookmark' | 'page_note';
  title: string;
  subtitle: string;
  path?: string;
  course_id?: string;
  page?: number;
  notebook_id?: string;
}

export interface IndexProgress {
  course_id: string;
  course_name: string;
  current: number;
  total: number;
  current_file: string;
  status: 'running' | 'completed' | 'cancelled' | 'error';
  error?: string;
}

export interface PendingFile {
  id: string;
  course_id: string;
  course_name: string;
  path: string;
  filename: string;
  detected_at: string;
}

export interface CreateCourseInput {
  name: string;
  code?: string;
  semester?: string;
  description?: string;
  color?: string;
  icon?: string;
  root_directory?: string;
}

export interface UpdateCourseInput {
  name?: string;
  code?: string;
  semester?: string;
  description?: string;
  color?: string;
  icon?: string;
  root_directory?: string | null;
  archived?: boolean;
}

export interface CreateTaskInput {
  title: string;
  course_id?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_date?: string;
  document_id?: string;
  note_id?: string;
  page?: number;
}

export interface UpdateTaskInput {
  title?: string;
  course_id?: string | null;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_date?: string | null;
  document_id?: string | null;
  note_id?: string | null;
  page?: number | null;
}

export interface DocumentFilters {
  course_id?: string;
  extension?: string;
  tag_id?: string;
  is_missing?: boolean;
  search?: string;
}

export interface DashboardData {
  greeting: string;
  courses: CourseWithStats[];
  upcoming_tasks: TaskWithCourse[];
  overdue_tasks: TaskWithCourse[];
  recent_documents: DocumentWithCourse[];
  pending_files: PendingFile[];
  recent_notes: Note[];
  active_session: StudySession | null;
}

export type AnnotationType = 'stroke' | 'highlighter' | 'text' | 'line' | 'arrow' | 'rect' | 'ellipse' | 'image';
export type ReaderTool = 'pan' | 'pen' | 'highlighter' | 'eraser' | 'select' | 'text' | 'line' | 'arrow' | 'rect' | 'ellipse';
export type ZoomMode = 'fit-width' | 'fit-page' | 'actual' | 'custom';

export interface OpenDocumentResult {
  mode: 'internal' | 'external';
  documentId: string;
}

export interface DocumentReadingState {
  document_id: string;
  last_page: number;
  zoom_level: number;
  scroll_x: number;
  scroll_y: number;
  updated_at: string;
}

export interface Annotation {
  id: string;
  document_id: string;
  page: number;
  type: AnnotationType;
  color: string;
  width: number;
  opacity: number;
  data: string;
  created_at: string;
  updated_at: string;
}

export interface Bookmark {
  id: string;
  document_id: string;
  page: number;
  title: string;
  note: string | null;
  created_at: string;
}

export interface PageNote {
  id: string;
  document_id: string;
  page: number;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface ExportData {
  exported_at: string;
  courses: Course[];
  documents: Document[];
  tasks: Task[];
  tags: Tag[];
  annotations: Annotation[];
  bookmarks: Bookmark[];
  page_notes: PageNote[];
  reading_states: DocumentReadingState[];
  notes: Note[];
  notebooks: Notebook[];
  study_sessions: StudySession[];
}

export interface StrokePoint {
  x: number;
  y: number;
  p?: number;
}

export interface StrokeData {
  points: StrokePoint[];
}

export interface TextAnnotationData {
  x: number;
  y: number;
  content: string;
  fontSize: number;
}

export interface ShapeData {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface ImageAnnotationData {
  x: number;
  y: number;
  w: number;
  h: number;
  src: string;
  locked?: boolean;
}

export interface PdfTabState {
  documentId: string;
  filename: string;
  currentPage: number;
  totalPages: number;
  zoom: number;
  zoomMode: ZoomMode;
}

export const SUPPORTED_EXTENSIONS = new Set([
  '.pdf', '.md', '.txt', '.png', '.jpg', '.jpeg', '.svg',
  '.py', '.m', '.ipynb', '.csv', '.tex', '.rnote', '.doc', '.docx',
]);

export const MIME_TYPES: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.md': 'text/markdown',
  '.txt': 'text/plain',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.py': 'text/x-python',
  '.m': 'text/x-matlab',
  '.ipynb': 'application/x-ipynb+json',
  '.csv': 'text/csv',
  '.tex': 'application/x-tex',
  '.rnote': 'application/octet-stream',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

export const ANNOTATION_SCHEMA_VERSION = 1;

export function wrapAnnotationData(data: Record<string, unknown>): string {
  return JSON.stringify({ v: ANNOTATION_SCHEMA_VERSION, ...data });
}

export function parseAnnotationData(raw: string): Record<string, unknown> {
  const parsed = JSON.parse(raw) as Record<string, unknown>;
  if (parsed.v !== undefined) {
    const { v: _v, ...rest } = parsed;
    return rest;
  }
  return parsed;
}

export type NoteType = 'markdown' | 'handwritten' | 'mixed';
export type NoteLinkTarget = 'document' | 'note' | 'task' | 'notebook';
export type NoteEditorMode = 'edit' | 'preview' | 'split';

export interface Note {
  id: string;
  title: string;
  content: string;
  course_id: string | null;
  type: NoteType;
  created_from: string | null;
  created_at: string;
  updated_at: string;
  course_name?: string | null;
  is_favorite?: number;
}

export interface Notebook {
  id: string;
  title: string;
  course_id: string | null;
  source_document_id?: string | null;
  created_at: string;
  updated_at: string;
  course_name?: string | null;
  page_count?: number;
  is_favorite?: number;
  is_course_default?: number;
}

export interface PdfNotebookImportPrepareResult {
  notebookId: string;
  pageId: string;
  title: string;
  /** Set when the PDF becomes one page of an existing notebook (not a notebook of its own). */
  pageOnly?: boolean;
  /** Filename prefix keeping this import's page images apart from earlier imports in the same notebook. */
  assetPrefix?: string;
}

export interface PdfNotebookImportPrepareFileResult extends PdfNotebookImportPrepareResult {
  filePath: string;
}

export interface PdfNotebookImportFinalizeInput {
  notebookId: string;
  pageId: string;
  canvasHeight: number;
  strokes: Omit<PageStroke, 'created_at' | 'updated_at'>[];
  /** Sheet grid the imported slides were laid out on. */
  grid?: { cols: number; rows: number; pageSize: NotebookPageSize };
}

export type NotebookBackground = 'blank' | 'ruled' | 'grid' | 'engineering' | 'dots' | 'cornell';
export type NotebookPageSize = 'a4' | 'letter' | 'landscape' | 'full';

export const NOTEBOOK_BG_SIZE_LIMITS = { min: 10, max: 80 } as const;

export const NOTEBOOK_GRID_LIMITS = { maxCols: 8, maxRows: 100, defaultCols: 3 } as const;

export interface NotebookPage {
  id: string;
  notebook_id: string;
  title: string;
  page_index: number;
  content: string;
  page_size: NotebookPageSize | string;
  background: NotebookBackground | string;
  canvas_height: number;
  scroll_offset_y: number;
  source_document_id?: string | null;
  /** Sheet grid size; 0 means the legacy continuous canvas. */
  grid_cols?: number;
  grid_rows?: number;
  /** Spacing of the background rules/grid in px; 0 or missing = the background's default. */
  bg_size?: number;
  created_at: string;
  updated_at: string;
}

export interface PageStroke {
  id: string;
  page_id: string;
  type: AnnotationType;
  color: string;
  width: number;
  opacity: number;
  data: string;
  created_at: string;
  updated_at: string;
}

export interface NoteLink {
  id: string;
  note_id: string;
  target_type: NoteLinkTarget;
  target_id: string;
  page: number | null;
  snippet: string | null;
  created_at: string;
}

export interface StudySession {
  id: string;
  course_id: string | null;
  document_id: string | null;
  note_id: string | null;
  notebook_id: string | null;
  title: string | null;
  started_at: string;
  ended_at: string | null;
  duration_seconds: number;
  activity_type: string | null;
  is_paused: number;
  pause_started_at: string | null;
  paused_seconds: number;
  course_name?: string | null;
}

export interface CreateNoteInput {
  title: string;
  content?: string;
  course_id?: string;
  type?: NoteType;
  created_from?: string;
}

export interface UpdateNoteInput {
  title?: string;
  content?: string;
  course_id?: string | null;
  type?: NoteType;
  is_favorite?: number;
}

export interface CreateNotebookInput {
  title: string;
  course_id?: string;
}

export interface CreateNoteLinkInput {
  note_id: string;
  target_type: NoteLinkTarget;
  target_id: string;
  page?: number;
  snippet?: string;
}

export interface StartSessionInput {
  course_id?: string;
  document_id?: string;
  note_id?: string;
  notebook_id?: string;
  title?: string;
  activity_type?: string;
}
