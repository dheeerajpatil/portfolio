import { API_BASE } from './config';
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function readingMinutes(markdown: string): number {
  const words = markdown.replace(/```[\s\S]*?```/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function formatDate(iso: string | null | undefined, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-GB', opts);
}

/** Resolve a path inside /public against the deployed base path. */
export function asset(path: string): string {
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) return path;
  return import.meta.env.BASE_URL + path.replace(/^\//, '');
}

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(' ');
}

/** "Scheduled" = published with a future date. */
export function postState(p: { status: string; published_at: string | null }): 'draft' | 'scheduled' | 'published' {
  if (p.status !== 'published') return 'draft';
  if (p.published_at && new Date(p.published_at).getTime() > Date.now()) return 'scheduled';
  return 'published';
}

export function errorMessage(e: unknown): string {
  if (e && typeof e === 'object' && 'message' in e) return String((e as { message: unknown }).message);
  return 'Something went wrong. Please try again.';
}

/**
 * Uploaded images are stored as paths relative to the API (e.g. "uploads/2026/12/x.jpg"),
 * so content keeps working when the API moves. This turns them into loadable URLs.
 */
export function mediaUrl(path: string | null | undefined): string {
  if (!path) return '';
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:') || path.startsWith('/')) return path;
  return `${API_BASE}/${path.replace(/^\.?\//, '')}`;
}
