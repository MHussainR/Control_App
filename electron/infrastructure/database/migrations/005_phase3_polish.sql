-- Phase 3 critic follow-up: page paper, study pause, task page, favorites

ALTER TABLE notebook_pages ADD COLUMN page_size TEXT NOT NULL DEFAULT 'a4';
ALTER TABLE notebook_pages ADD COLUMN background TEXT NOT NULL DEFAULT 'blank';

ALTER TABLE study_sessions ADD COLUMN activity_type TEXT;
ALTER TABLE study_sessions ADD COLUMN is_paused INTEGER NOT NULL DEFAULT 0;
ALTER TABLE study_sessions ADD COLUMN pause_started_at TEXT;
ALTER TABLE study_sessions ADD COLUMN paused_seconds INTEGER NOT NULL DEFAULT 0;

ALTER TABLE tasks ADD COLUMN page INTEGER;

ALTER TABLE notes ADD COLUMN is_favorite INTEGER NOT NULL DEFAULT 0;
ALTER TABLE notebooks ADD COLUMN is_favorite INTEGER NOT NULL DEFAULT 0;
