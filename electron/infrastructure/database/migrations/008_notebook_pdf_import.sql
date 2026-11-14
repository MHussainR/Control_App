-- Link notebooks to source PDF documents for import workflows

ALTER TABLE notebooks ADD COLUMN source_document_id TEXT REFERENCES documents(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_notebooks_source_document ON notebooks(source_document_id);
