import { useEffect, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';

interface OutlineNode {
  title: string;
  page: number | null;
  items: OutlineNode[];
}

interface PdfOutlinePanelProps {
  pdfDoc: PDFDocumentProxy;
  onNavigate: (page: number) => void;
}

async function resolveOutline(pdfDoc: PDFDocumentProxy): Promise<OutlineNode[]> {
  const raw = await pdfDoc.getOutline();
  if (!raw) return [];

  async function resolveItem(item: { title: string; dest: unknown; items?: unknown[] }): Promise<OutlineNode> {
    let page: number | null = null;
    try {
      let dest = item.dest;
      if (typeof dest === 'string') dest = await pdfDoc.getDestination(dest);
      if (Array.isArray(dest) && dest[0]) {
        const pageIndex = await pdfDoc.getPageIndex(dest[0] as { num: number; gen: number });
        page = pageIndex + 1;
      }
    } catch {
      page = null;
    }
    const children = item.items
      ? await Promise.all((item.items as { title: string; dest: unknown; items?: unknown[] }[]).map(resolveItem))
      : [];
    return { title: item.title, page, items: children };
  }

  return Promise.all(raw.map(resolveItem));
}

function OutlineItem({ node, onNavigate, depth = 0 }: {
  node: OutlineNode;
  onNavigate: (page: number) => void;
  depth?: number;
}) {
  return (
    <>
      <button
        className="pdf-outline-item"
        style={{ paddingLeft: 12 + depth * 12 }}
        disabled={node.page == null}
        onClick={() => node.page != null && onNavigate(node.page)}
      >
        <span className="pdf-outline-title">{node.title}</span>
        {node.page != null && <span className="pdf-outline-page">p.{node.page}</span>}
      </button>
      {node.items.map((child, i) => (
        <OutlineItem key={`${depth}-${i}-${child.title}`} node={child} onNavigate={onNavigate} depth={depth + 1} />
      ))}
    </>
  );
}

export function PdfOutlinePanel({ pdfDoc, onNavigate }: PdfOutlinePanelProps) {
  const [outline, setOutline] = useState<OutlineNode[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    resolveOutline(pdfDoc).then(nodes => {
      if (!cancelled) {
        setOutline(nodes);
        setLoading(false);
      }
    }).catch(() => {
      if (!cancelled) setLoading(false);
    });
    return () => { cancelled = true; };
  }, [pdfDoc]);

  return (
    <div className="pdf-panel pdf-outline-panel">
      <div className="pdf-panel-title">Outline</div>
      {loading && <p className="pdf-panel-empty">Loading…</p>}
      {!loading && outline.length === 0 && <p className="pdf-panel-empty">No outline available.</p>}
      {outline.map((node, i) => (
        <OutlineItem key={i} node={node} onNavigate={onNavigate} />
      ))}
    </div>
  );
}
