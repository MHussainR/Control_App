-- Allow image strokes in notebook and note ink layers (SQLite cannot alter CHECK in place)

PRAGMA foreign_keys=OFF;

CREATE TABLE page_strokes_new (
  id TEXT PRIMARY KEY,
  page_id TEXT NOT NULL REFERENCES notebook_pages(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('stroke', 'highlighter', 'text', 'line', 'arrow', 'rect', 'ellipse', 'image')),
  color TEXT NOT NULL,
  width REAL NOT NULL DEFAULT 2,
  opacity REAL NOT NULL DEFAULT 1,
  data TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
INSERT INTO page_strokes_new SELECT * FROM page_strokes;
DROP TABLE page_strokes;
ALTER TABLE page_strokes_new RENAME TO page_strokes;
CREATE INDEX IF NOT EXISTS idx_page_strokes_page ON page_strokes(page_id);

CREATE TABLE note_strokes_new (
  id TEXT PRIMARY KEY,
  note_id TEXT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('stroke', 'highlighter', 'text', 'line', 'arrow', 'rect', 'ellipse', 'image')),
  color TEXT NOT NULL,
  width REAL NOT NULL DEFAULT 2,
  opacity REAL NOT NULL DEFAULT 1,
  data TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
INSERT INTO note_strokes_new SELECT * FROM note_strokes;
DROP TABLE note_strokes;
ALTER TABLE note_strokes_new RENAME TO note_strokes;
CREATE INDEX IF NOT EXISTS idx_note_strokes_note ON note_strokes(note_id);

PRAGMA foreign_keys=ON;
