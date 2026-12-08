import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { mediaUrl } from './utils';

marked.setOptions({ gfm: true, breaks: false });

// Open external links in a new tab and add ids to headings for deep links.
DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName === 'A') {
    const href = node.getAttribute('href') || '';
    if (/^https?:\/\//.test(href) && !href.includes(location.host)) {
      node.setAttribute('target', '_blank');
      node.setAttribute('rel', 'noopener noreferrer');
    }
  }
  if (node.tagName === 'IMG') {
    const src = node.getAttribute('src') || '';
    if (src.startsWith('uploads/')) node.setAttribute('src', mediaUrl(src));
    node.setAttribute('loading', 'lazy');
    node.setAttribute('decoding', 'async');
  }
});

/** Convert Markdown to sanitised HTML. Safe to inject with dangerouslySetInnerHTML. */
export function renderMarkdown(md: string): string {
  const raw = marked.parse(md || '', { async: false }) as string;
  const clean = DOMPurify.sanitize(raw, { USE_PROFILES: { html: true } });
  // Add slug ids to h2/h3 so articles can be linked section by section.
  return clean.replace(/<h([23])>(.*?)<\/h\1>/g, (_m, level, inner) => {
    const id = inner.replace(/<[^>]+>/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return `<h${level} id="${id}">${inner}</h${level}>`;
  });
}
