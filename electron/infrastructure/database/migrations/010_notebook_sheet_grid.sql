-- Notebook pages become a grid of fixed-size sheets (A4 etc). 0 columns/rows = legacy continuous canvas.

ALTER TABLE notebook_pages ADD COLUMN grid_cols INTEGER NOT NULL DEFAULT 0;
ALTER TABLE notebook_pages ADD COLUMN grid_rows INTEGER NOT NULL DEFAULT 0;
