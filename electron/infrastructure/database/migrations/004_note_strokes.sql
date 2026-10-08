CREATE TABLE IF NOT EXISTS note_strokes (
  id TEXT PRIMARY KEY,
  note_id TEXT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('stroke', 'highlighter', 'text', 'line', 'arrow', 'rect', 'ellipse')),
  color TEXT NOT NULL,
  width REAL NOT NULL DEFAULT 2,
  opacity REAL NOT NULL DEFAULT 1,
  data TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_note_strokes_note ON note_strokes(note_id);
