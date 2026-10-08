import { renderMarkdown } from './markdown';

export function MarkdownPreview({ content }: { content: string }) {
  return (
    <div
      className="md-preview"
      dangerouslySetInnerHTML={{ __html: renderMarkdown(content || '_Empty note_') }}
    />
  );
}
