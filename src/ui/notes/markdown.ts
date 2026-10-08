import { marked } from 'marked';
import katex from 'katex';

marked.setOptions({ gfm: true, breaks: true });

function protectFences(src: string): { text: string; slots: string[] } {
  const slots: string[] = [];
  const text = src.replace(/```[\s\S]*?```/g, block => {
    slots.push(block);
    return `\u0000MATHBLOCK${slots.length - 1}\u0000`;
  });
  return { text, slots };
}

function restoreFences(src: string, slots: string[]): string {
  return src.replace(/\u0000MATHBLOCK(\d+)\u0000/g, (_, i) => slots[Number(i)] ?? '');
}

function renderMath(src: string): string {
  let out = src.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => {
    try {
      return katex.renderToString(tex, { displayMode: true, throwOnError: false });
    } catch {
      return tex;
    }
  });
  out = out.replace(/(^|[^$])\$([^$\n]+?)\$/g, (_, pre, tex) => {
    try {
      return `${pre}${katex.renderToString(tex, { displayMode: false, throwOnError: false })}`;
    } catch {
      return `${pre}$${tex}$`;
    }
  });
  return out;
}

export function renderMarkdown(markdown: string): string {
  const protectedSrc = protectFences(markdown);
  const withMath = restoreFences(renderMath(protectedSrc.text), protectedSrc.slots);
  return marked.parse(withMath) as string;
}
