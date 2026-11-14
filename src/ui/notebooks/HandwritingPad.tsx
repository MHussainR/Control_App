import type { PageStroke } from '@shared/types';
import { InkCanvas } from './InkCanvas';

interface HandwritingPadProps {
  pageId?: string;
  noteId?: string;
  initialStrokes?: PageStroke[];
  pageSize?: string;
  background?: string;
  onStrokesChange?: (strokes: PageStroke[]) => void;
}

/** Compact fixed-size ink pad for mixed notes. */
export function HandwritingPad(props: HandwritingPadProps) {
  return <InkCanvas {...props} variant="fixed" />;
}
