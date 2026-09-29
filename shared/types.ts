export type TaskStatus = 'todo' | 'in_progress' | 'completed' | 'cancelled';
export type TaskPriority = 'low' | 'normal' | 'high' | 'urgent';
export type Theme = 'dark' | 'light' | 'system';
export type NavSection = 'dashboard' | 'courses' | 'tasks' | 'documents' | 'search' | 'settings';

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
  window_width: number;
  window_height: number;
  window_x: number | null;
  window_y: number | null;
}

export interface SearchResult {
  id: string;
  type: 'document' | 'task' | 'course';
  title: string;
  subtitle: string;
  path?: string;
  course_id?: string;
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
}

export interface UpdateTaskInput {
  title?: string;
  course_id?: string | null;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_date?: string | null;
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
}

export interface ExportData {
  exported_at: string;
  courses: Course[];
  documents: Document[];
  tasks: Task[];
  tags: Tag[];
}

export const SUPPORTED_EXTENSIONS = new Set([
  '.pdf', '.md', '.txt', '.png', '.jpg', '.jpeg', '.svg',
  '.py', '.m', '.ipynb', '.csv', '.tex',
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
};
