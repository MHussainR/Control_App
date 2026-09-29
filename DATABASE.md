# Database Schema

Master's OS uses SQLite with WAL mode and foreign-key enforcement.

**Location**: `~/.config/Master's OS/masters-os.sqlite` (Electron userData path)

## Tables (Phase 1)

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

## Migrations

Migrations live in `electron/infrastructure/database/migrations/`. Applied once on first launch. Future phases add new migration files (002, 003, …) without destructive recreation.

## Planned Tables (Future Phases)

- `notes`, `notebooks`, `annotations` (Phase 2–3)
- `study_sessions` (Phase 3)
- `papers`, `citations`, `research_projects` (Phase 5)
- `experiments`, `datasets` (Phase 4–5)

## Backup

Settings → Database → Backup Now creates a timestamped copy in `userData/backups/`.
