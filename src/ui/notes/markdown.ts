import { marked } from 'marked';
import katex from 'katex';
import DOMPurify from 'dompurify';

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

// Note content is untrusted (pasted text, imported files). Raw HTML in markdown must never
// reach the DOM unsanitized: the renderer has access to the full preload API.
const SAFE_URI = /^(?:(?:https?|mailto|mastersos):|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i;

DOMPurify.addHook('afterSanitizeAttributes', node => {
  if (node.tagName === 'A') {
    node.setAttribute('target', '_blank');
    node.setAttribute('rel', 'noopener noreferrer');
  }
});

export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true, svg: true, mathMl: true },
    FORBID_TAGS: ['style', 'form', 'input', 'button', 'textarea', 'select', 'iframe', 'object', 'embed', 'link', 'meta', 'base'],
    FORBID_ATTR: ['srcdoc', 'formaction'],
    ALLOWED_URI_REGEXP: SAFE_URI,
  });
}

export function renderMarkdown(markdown: string): string {
  const protectedSrc = protectFences(markdown);
  const withMath = restoreFences(renderMath(protectedSrc.text), protectedSrc.slots);
  return sanitizeHtml(marked.parse(withMath) as string);
}
