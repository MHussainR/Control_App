import { useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';

export function usePdfSearch(pdfDoc: PDFDocumentProxy | null, onGoToPage: (page: number) => void) {
  const [showSearch, setShowSearch] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ page: number; text: string }[]>([]);
  const [searchIndex, setSearchIndex] = useState(0);
  const [searchNoTextLayer, setSearchNoTextLayer] = useState(false);

  const runSearch = async () => {
    if (!pdfDoc || !searchQuery.trim()) return;
    const results: { page: number; text: string }[] = [];
    let hasText = false;
    for (let i = 1; i <= pdfDoc.numPages; i++) {
      const page = await pdfDoc.getPage(i);
      const content = await page.getTextContent();
      const text = content.items.map(item => ('str' in item ? item.str : '')).join(' ');
      if (text.trim()) hasText = true;
      const lower = text.toLowerCase(), q = searchQuery.toLowerCase();
      for (let start = 0; start < lower.length;) {
        const idx = lower.indexOf(q, start);
        if (idx === -1) break;
        results.push({ page: i, text: `...${text.substring(Math.max(0, idx - 30), idx + searchQuery.length + 30)}...` });
        start = idx + q.length;
      }
    }
    setSearchNoTextLayer(!hasText);
    setSearchResults(results);
    setSearchIndex(0);
    setShowSearchResults(true);
    if (results.length > 0) onGoToPage(results[0].page);
  };

  const goToResult = (index: number) => {
    setSearchIndex(index);
    onGoToPage(searchResults[index].page);
  };

  return {
    showSearch, setShowSearch, showSearchResults, searchQuery, setSearchQuery,
    searchResults, searchIndex, searchNoTextLayer, runSearch, goToResult,
  };
}
