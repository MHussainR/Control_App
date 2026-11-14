import type {
  AppSettings,
  CreateCourseInput,
  CreateTaskInput,
  TaskPriority,
  TaskStatus,
  UpdateCourseInput,
  UpdateTaskInput,
} from '../../../shared/types.js';

const TASK_STATUSES: TaskStatus[] = ['todo', 'in_progress', 'completed', 'cancelled'];
const TASK_PRIORITIES: TaskPriority[] = ['low', 'normal', 'high', 'urgent'];
const THEMES = ['dark', 'light', 'system'];
const NAV_SECTIONS = ['dashboard', 'courses', 'tasks', 'documents', 'notes', 'notebooks', 'study', 'search', 'settings'];
const STARTUP = ['dashboard', 'last_section'];

export const LIMITS = {
  name: 200,
  code: 50,
  text: 20000,
  title: 500,
  search: 200,
  windowMinW: 900,
  windowMinH: 600,
  windowMax: 10000,
} as const;

function requireText(value: unknown, label: string, max: number): string {
  if (typeof value !== 'string') throw new Error(`${label} is required.`);
  const trimmed = value.trim();
  if (!trimmed) throw new Error(`${label} cannot be empty.`);
  if (trimmed.length > max) throw new Error(`${label} is too long (max ${max} characters).`);
  return trimmed;
}

function optionalText(value: unknown, label: string, max: number): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value !== 'string') throw new Error(`${label} must be text.`);
  const trimmed = value.trim();
  if (trimmed.length > max) throw new Error(`${label} is too long (max ${max} characters).`);
  return trimmed === '' ? null : trimmed;
}

export function normalizeDueDate(value: unknown): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}(?:[T ][\d:.+Z-]*)?$/.test(value)) {
    throw new Error('Due date must be a valid date (YYYY-MM-DD).');
  }
  const [y, m, d] = value.slice(0, 10).split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) {
    throw new Error('Due date must be a real calendar date.');
  }
  return value;
}

export function validateCourseCreate(input: CreateCourseInput): CreateCourseInput {
  if (!input || typeof input !== 'object') throw new Error('Invalid course.');
  return {
    ...input,
    name: requireText(input.name, 'Course name', LIMITS.name),
    code: optionalText(input.code, 'Course code', LIMITS.code) ?? undefined,
    semester: optionalText(input.semester, 'Semester', LIMITS.name) ?? undefined,
    description: optionalText(input.description, 'Description', LIMITS.text) ?? undefined,
  };
}

export function validateCourseUpdate(input: UpdateCourseInput): UpdateCourseInput {
  if (!input || typeof input !== 'object') throw new Error('Invalid course.');
  const out: UpdateCourseInput = { ...input };
  if (input.name !== undefined) out.name = requireText(input.name, 'Course name', LIMITS.name);
  if (input.code !== undefined) out.code = optionalText(input.code, 'Course code', LIMITS.code) as string | undefined;
  if (input.semester !== undefined) out.semester = optionalText(input.semester, 'Semester', LIMITS.name) as string | undefined;
  if (input.description !== undefined) out.description = optionalText(input.description, 'Description', LIMITS.text) as string | undefined;
  return out;
}

function checkEnum<T extends string>(value: unknown, allowed: readonly T[], label: string): T | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || !allowed.includes(value as T)) throw new Error(`${label} is not valid.`);
  return value as T;
}

function checkPage(value: unknown): number | null | undefined {
  if (value === undefined || value === null) return value as undefined | null;
  if (!Number.isInteger(value) || (value as number) < 1 || (value as number) > 100000) throw new Error('Page must be a positive whole number.');
  return value as number;
}

export function validateTaskCreate(input: CreateTaskInput): CreateTaskInput {
  if (!input || typeof input !== 'object') throw new Error('Invalid task.');
  return {
    ...input,
    title: requireText(input.title, 'Task title', LIMITS.title),
    description: optionalText(input.description, 'Description', LIMITS.text) ?? undefined,
    status: checkEnum(input.status, TASK_STATUSES, 'Status'),
    priority: checkEnum(input.priority, TASK_PRIORITIES, 'Priority'),
    due_date: normalizeDueDate(input.due_date) ?? undefined,
    page: checkPage(input.page) ?? undefined,
  };
}

export function validateTaskUpdate(input: UpdateTaskInput): UpdateTaskInput {
  if (!input || typeof input !== 'object') throw new Error('Invalid task.');
  const out: UpdateTaskInput = { ...input };
  if (input.title !== undefined) out.title = requireText(input.title, 'Task title', LIMITS.title);
  if (input.description !== undefined) out.description = optionalText(input.description, 'Description', LIMITS.text) as string | undefined;
  if (input.status !== undefined) out.status = checkEnum(input.status, TASK_STATUSES, 'Status');
  if (input.priority !== undefined) out.priority = checkEnum(input.priority, TASK_PRIORITIES, 'Priority');
  if (input.due_date !== undefined) out.due_date = normalizeDueDate(input.due_date);
  if (input.page !== undefined) out.page = checkPage(input.page);
  return out;
}

function clampInt(value: unknown, min: number, max: number): number | null {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return null;
  return Math.min(max, Math.max(min, Math.round(n)));
}

/** Keep only known settings keys with valid values; never trust the renderer's patch as-is. */
export function sanitizeSettingsPatch(partial: Partial<AppSettings>): Partial<AppSettings> {
  const out: Record<string, unknown> = {};
  if (!partial || typeof partial !== 'object') return out;
  for (const key of Object.keys(partial) as (keyof AppSettings)[]) {
    const v = partial[key] as unknown;
    switch (key) {
      case 'theme': if (THEMES.includes(v as string)) out.theme = v; break;
      case 'last_nav_section': if (NAV_SECTIONS.includes(v as string)) out.last_nav_section = v; break;
      case 'startup_behavior': if (STARTUP.includes(v as string)) out.startup_behavior = v; break;
      case 'sidebar_collapsed':
      case 'restore_pdf_workspace': if (typeof v === 'boolean') out[key] = v; break;
      case 'default_course_id':
      case 'last_course_id': if (v === null || (typeof v === 'string' && v.length <= 100)) out[key] = v; break;
      case 'pdf_workspace': if (v === null || (typeof v === 'string' && v.length <= 1_000_000)) out[key] = v; break;
      case 'window_width': { const n = clampInt(v, LIMITS.windowMinW, LIMITS.windowMax); if (n !== null) out[key] = n; break; }
      case 'window_height': { const n = clampInt(v, LIMITS.windowMinH, LIMITS.windowMax); if (n !== null) out[key] = n; break; }
      case 'window_x':
      case 'window_y': {
        if (v === null) { out[key] = null; break; }
        const n = clampInt(v, -20000, 20000);
        if (n !== null) out[key] = n;
        break;
      }
      default: break; // unknown keys are dropped
    }
  }
  return out as Partial<AppSettings>;
}

export function normalizeSearchQuery(q: unknown): string {
  if (typeof q !== 'string') return '';
  return q.trim().slice(0, LIMITS.search);
}

/** Escape LIKE wildcards so user text is matched literally. */
export function toLikePattern(q: string): string {
  return `%${q.replace(/[\\%_]/g, m => `\\${m}`)}%`;
}
