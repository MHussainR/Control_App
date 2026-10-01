-- Phase 2: PDF reading, annotations, bookmarks, page notes

CREATE TABLE IF NOT EXISTS document_reading_state (
  document_id TEXT PRIMARY KEY REFERENCES documents(id) ON DELETE CASCADE,
  last_page INTEGER NOT NULL DEFAULT 1,
  zoom_level REAL NOT NULL DEFAULT 1.0,
  scroll_x REAL NOT NULL DEFAULT 0,
  scroll_y REAL NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS annotations (
  id TEXT PRIMARY KEY,
  document_id TEXT NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  page INTEGER NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('stroke', 'highlighter', 'text', 'line', 'arrow', 'rect', 'ellipse')),
  color TEXT NOT NULL,
  width REAL NOT NULL DEFAULT 2,
  opacity REAL NOT NULL DEFAULT 1,
  data TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS bookmarks (
  id TEXT PRIMARY KEY,
  document_id TEXT NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  page INTEGER NOT NULL,
  title TEXT NOT NULL,
  note TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS page_notes (
  id TEXT PRIMARY KEY,
  document_id TEXT NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  page INTEGER NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(document_id, page)
);

CREATE INDEX IF NOT EXISTS idx_annotations_document_page ON annotations(document_id, page);
CREATE INDEX IF NOT EXISTS idx_bookmarks_document ON bookmarks(document_id);
CREATE INDEX IF NOT EXISTS idx_page_notes_document ON page_notes(document_id);
