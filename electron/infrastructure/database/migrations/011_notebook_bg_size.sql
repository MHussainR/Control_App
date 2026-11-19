-- Per-page spacing of the ruled / grid / dots background in px. 0 = the background's default.

ALTER TABLE notebook_pages ADD COLUMN bg_size INTEGER NOT NULL DEFAULT 0;
