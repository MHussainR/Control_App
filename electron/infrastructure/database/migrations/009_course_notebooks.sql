-- Every course gets one default notebook; PDF pages added to it remember their source document.

ALTER TABLE notebooks ADD COLUMN is_course_default INTEGER NOT NULL DEFAULT 0;
ALTER TABLE notebook_pages ADD COLUMN source_document_id TEXT REFERENCES documents(id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_notebooks_course_default
  ON notebooks(course_id) WHERE is_course_default = 1;
CREATE INDEX IF NOT EXISTS idx_notebook_pages_source_document ON notebook_pages(source_document_id);
