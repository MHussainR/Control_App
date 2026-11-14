-- Semi-infinite notebook canvas dimensions

ALTER TABLE notebook_pages ADD COLUMN canvas_height INTEGER NOT NULL DEFAULT 3369;
ALTER TABLE notebook_pages ADD COLUMN scroll_offset_y INTEGER NOT NULL DEFAULT 0;
