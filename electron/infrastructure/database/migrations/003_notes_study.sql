-- Phase 3: notes, notebooks, links, study sessions

CREATE TABLE IF NOT EXISTS notes (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  course_id TEXT REFERENCES courses(id) ON DELETE SET NULL,
  type TEXT NOT NULL DEFAULT 'markdown' CHECK (type IN ('markdown', 'handwritten', 'mixed')),
  created_from TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS notebooks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  course_id TEXT REFERENCES courses(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS notebook_pages (
  id TEXT PRIMARY KEY,
  notebook_id TEXT NOT NULL REFERENCES notebooks(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Untitled page',
  page_index INTEGER NOT NULL DEFAULT 0,
  content TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS page_strokes (
  id TEXT PRIMARY KEY,
  page_id TEXT NOT NULL REFERENCES notebook_pages(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('stroke', 'highlighter', 'text', 'line', 'arrow', 'rect', 'ellipse')),
  color TEXT NOT NULL,
  width REAL NOT NULL DEFAULT 2,
  opacity REAL NOT NULL DEFAULT 1,
  data TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS note_links (
  id TEXT PRIMARY KEY,
  note_id TEXT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL CHECK (target_type IN ('document', 'note', 'task', 'notebook')),
  target_id TEXT NOT NULL,
  page INTEGER,
  snippet TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS study_sessions (
  id TEXT PRIMARY KEY,
  course_id TEXT REFERENCES courses(id) ON DELETE SET NULL,
  document_id TEXT REFERENCES documents(id) ON DELETE SET NULL,
  note_id TEXT REFERENCES notes(id) ON DELETE SET NULL,
  notebook_id TEXT REFERENCES notebooks(id) ON DELETE SET NULL,
  title TEXT,
  started_at TEXT NOT NULL,
  ended_at TEXT,
  duration_seconds INTEGER NOT NULL DEFAULT 0
);

ALTER TABLE tasks ADD COLUMN document_id TEXT;
ALTER TABLE tasks ADD COLUMN note_id TEXT;

CREATE INDEX IF NOT EXISTS idx_notes_course ON notes(course_id);
CREATE INDEX IF NOT EXISTS idx_notes_updated ON notes(updated_at);
CREATE INDEX IF NOT EXISTS idx_notebooks_course ON notebooks(course_id);
CREATE INDEX IF NOT EXISTS idx_notebook_pages_notebook ON notebook_pages(notebook_id, page_index);
CREATE INDEX IF NOT EXISTS idx_page_strokes_page ON page_strokes(page_id);
CREATE INDEX IF NOT EXISTS idx_note_links_note ON note_links(note_id);
CREATE INDEX IF NOT EXISTS idx_note_links_target ON note_links(target_type, target_id);
CREATE INDEX IF NOT EXISTS idx_study_sessions_started ON study_sessions(started_at);
