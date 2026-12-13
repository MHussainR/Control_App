# Database Schema

ControlDesk uses SQLite with WAL mode and foreign-key enforcement.

**Location**: `~/.config/masters-os/masters-os.sqlite` (Electron userData path)

## Tables (foundation)

### courses

| Column | Type | Notes |
|--------|------|-------|
| id | TEXT PK | UUID |
| name | TEXT | Required |
| code | TEXT | e.g. CSE-501 |
| semester | TEXT | |
| description | TEXT | |
| color | TEXT | Hex color, default #3b82f6 |
| icon | TEXT | Future use |
| root_directory | TEXT | Absolute path |
| archived | INTEGER | 0 or 1 |
| created_at | TEXT | ISO 8601 |
| updated_at | TEXT | ISO 8601 |

### documents

| Column | Type | Notes |
|--------|------|-------|
| id | TEXT PK | UUID |
| course_id | TEXT FK | → courses(id) ON DELETE CASCADE |
| path | TEXT UNIQUE | Absolute filesystem path |
| filename | TEXT | |
| extension | TEXT | e.g. .pdf |
| file_size | INTEGER | Bytes |
| modified_at | TEXT | File mtime |
| created_at | TEXT | |
| mime_type | TEXT | |
| is_missing | INTEGER | 1 if file no longer exists |
| last_indexed_at | TEXT | |
| last_opened_at | TEXT | For "recent" lists |

### tasks

| Column | Type | Notes |
|--------|------|-------|
| id | TEXT PK | UUID |
| course_id | TEXT FK | → courses(id) ON DELETE SET NULL |
| title | TEXT | Required |
| description | TEXT | |
| status | TEXT | todo, in_progress, completed, cancelled |
| priority | TEXT | low, normal, high, urgent |
| due_date | TEXT | YYYY-MM-DD |
| created_at | TEXT | |
| updated_at | TEXT | |
| completed_at | TEXT | |

### tags / document_tags / course_tags

Basic tagging system for future use.

### pending_files

Files detected by the watcher that await user confirmation before indexing.

### app_settings

Key-value store for application preferences.

## Tables (PDF reader)

| Table | Purpose | Key columns |
|-------|---------|-------------|
| `document_reading_state` | Last page, zoom and scroll per document | `document_id` PK → documents (cascade), `last_page`, `zoom_level`, `scroll_x`, `scroll_y` |
| `annotations` | Ink and shapes drawn on PDF pages | `document_id`, `page`, `type`, `color`, `width`, `opacity`, `data` (JSON, normalised page coordinates) |
| `bookmarks` | Named page bookmarks | `document_id`, `page`, `title`, `note` |
| `page_notes` | One text note per PDF page | `document_id`, `page`, `content`; unique per (document, page) |

Annotation `type` is one of `stroke`, `highlighter`, `text`, `line`, `arrow`, `rect`, `ellipse`. The original PDF file is never modified.

## Tables (notes, notebooks, study)

| Table | Purpose | Key columns |
|-------|---------|-------------|
| `notes` | Markdown notes with LaTeX | `title`, `content`, `course_id` (set null on delete), `type` (`markdown`, `handwritten`, `mixed`), `is_favorite` |
| `note_strokes` | Ink layer on a note | `note_id` → notes (cascade), plus the same stroke columns as `annotations` |
| `note_links` | Links from a note to a document, note, task or notebook | `note_id`, `target_type`, `target_id`, `page`, `snippet` |
| `notebooks` | Handwritten notebooks | `title`, `course_id`, `is_favorite`, `source_document_id` (PDF the notebook was imported from, set null on delete), `is_course_default` (1 for a course's default notebook; at most one per course) |
| `notebook_pages` | Pages of a notebook | `notebook_id` → notebooks (cascade), `page_index`, `page_size`, `background`, `canvas_height`, `scroll_offset_y`, `source_document_id` (PDF shown on the page, set null on delete), `grid_cols` / `grid_rows` (sheet grid; 0 = continuous canvas), `bg_size` (rule/grid spacing in px; 0 = the background's default) |
| `page_strokes` | Ink, shapes and images on a notebook page | `page_id` → notebook_pages (cascade), `type`, `color`, `width`, `opacity`, `data` (JSON) |
| `study_sessions` | Timed study sessions | `course_id`, `document_id`, `note_id`, `notebook_id`, `started_at`, `ended_at`, `duration_seconds`, `activity_type`, `is_paused`, `paused_seconds` |

`tasks` also gained `document_id`, `note_id` and `page` so a task can point at a specific place in a document or note. A notebook always keeps at least one page. Stroke `type` additionally allows `image` (imported PDF pages and pasted images); the image files live in `~/.config/masters-os/notebook-assets/<notebook id>/`.

## Migrations

Migrations live in `electron/infrastructure/database/migrations/` and are applied once, in order, on launch. A released migration is never edited; schema changes are always a new file.

| File | Adds |
|------|------|
| `001_initial.sql` | courses, documents, tasks, tags, pending files, settings |
| `002_pdf_features.sql` | reading state, annotations, bookmarks, page notes |
| `003_notes_study.sql` | notes, notebooks, pages, strokes, note links, study sessions |
| `004_note_strokes.sql` | ink layer for notes |
| `005_phase3_polish.sql` | page size and background, session pause tracking, task page, favorites |
| `006_notebook_canvas.sql` | semi-infinite canvas: `canvas_height`, `scroll_offset_y` |
| `007_image_strokes.sql` | allows `image` strokes (rebuilds `page_strokes` and `note_strokes`) |
| `008_notebook_pdf_import.sql` | `notebooks.source_document_id` for PDF-to-notebook import |
| `009_course_notebooks.sql` | `notebooks.is_course_default` (unique per course), `notebook_pages.source_document_id` |
| `010_notebook_sheet_grid.sql` | `notebook_pages.grid_cols`, `grid_rows` (existing pages stay 0 = continuous canvas) |
| `011_notebook_bg_size.sql` | `notebook_pages.bg_size` |

## Possible future tables

- `papers`, `citations`, `research_projects`
- `experiments`, `datasets`

## Backup

Settings → Database → Backup Now creates a timestamped copy in `userData/backups/`. Each backup is the database (`masters-os-backup-<time>.sqlite`) plus a folder `masters-os-backup-<time>-assets/` holding the notebook images (imported PDF pages and pasted pictures).

To restore by hand (there is no restore button yet), with the app closed, in `~/.config/masters-os/`:

1. Move the current `masters-os.sqlite`, `masters-os.sqlite-wal`, `masters-os.sqlite-shm` and `notebook-assets/` somewhere safe.
2. Copy the backup's `.sqlite` file to `masters-os.sqlite`.
3. Copy the backup's `-assets` folder to `notebook-assets`.

Course files themselves are never part of a backup.
