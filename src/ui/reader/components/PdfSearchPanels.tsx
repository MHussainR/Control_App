interface SearchResult { page: number; text: string; }

interface PdfSearchPanelsProps {
  showSearch: boolean;
  showSearchResults: boolean;
  searchQuery: string;
  searchResults: SearchResult[];
  searchIndex: number;
  searchNoTextLayer: boolean;
  onSearchQueryChange: (q: string) => void;
  onSearch: () => void;
  onGoToResult: (index: number) => void;
}

export function PdfSearchPanels({
  showSearch, showSearchResults, searchQuery, searchResults, searchIndex, searchNoTextLayer,
  onSearchQueryChange, onSearch, onGoToResult,
}: PdfSearchPanelsProps) {
  return (
    <>
      {showSearch && (
        <div className="pdf-search-bar">
          <input className="form-input" style={{ flex: 1 }} value={searchQuery}
            onChange={e => onSearchQueryChange(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && onSearch()}
            placeholder="Search in PDF…" autoFocus />
          <button className="btn btn-primary btn-sm" onClick={onSearch}>Search</button>
          {searchResults.length > 0 && (
            <>
              <span style={{ fontSize: 12 }}>{searchIndex + 1} / {searchResults.length}</span>
              <button className="btn btn-secondary btn-sm" onClick={() => onGoToResult((searchIndex - 1 + searchResults.length) % searchResults.length)}>Prev</button>
              <button className="btn btn-secondary btn-sm" onClick={() => onGoToResult((searchIndex + 1) % searchResults.length)}>Next</button>
            </>
          )}
          {searchNoTextLayer && <span style={{ fontSize: 12, color: 'var(--warning)' }}>No text layer (scanned PDF)</span>}
          {searchResults.length === 0 && searchQuery && !searchNoTextLayer && (
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>No results</span>
          )}
        </div>
      )}
      {showSearchResults && searchResults.length > 0 && (
        <div className="pdf-search-results">
          {searchResults.map((r, i) => (
            <button key={`${r.page}-${i}`} className={`pdf-search-result ${i === searchIndex ? 'active' : ''}`}
              onClick={() => onGoToResult(i)}>
              <span className="pdf-search-result-page">Page {r.page}</span>
              <span className="pdf-search-result-text">{r.text}</span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
