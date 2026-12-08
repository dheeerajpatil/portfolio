import { api } from './api';
import type { Blog, Category, ContactMessage, Tag } from './types';
import { mediaUrl, slugify } from './utils';

/* ------------------------------- Public ------------------------------ */

export type PublicQuery = { page?: number; pageSize?: number; category?: string; search?: string };

export async function listPublishedPosts({ page = 1, pageSize = 9, category, search }: PublicQuery = {}) {
  const r = await api<{ posts: Blog[]; total: number }>('/posts', { query: { page, pageSize, category, search } });
  return { posts: r.posts, total: r.total };
}

export async function getFeaturedPost(): Promise<Blog | null> {
  return (await api<{ post: Blog | null }>('/posts/featured')).post;
}

export async function getPostBySlug(slug: string): Promise<Blog | null> {
  try {
    return (await api<{ post: Blog }>(`/posts/${encodeURIComponent(slug)}`)).post;
  } catch (e) {
    if ((e as { status?: number }).status === 404) return null;
    throw e;
  }
}

export async function getRelatedPosts(post: Blog) {
  return (await api<{ posts: Blog[] }>(`/posts/${encodeURIComponent(post.slug)}/related`)).posts;
}

export async function listCategories(): Promise<Category[]> {
  return (await api<{ categories: Category[] }>('/categories')).categories;
}

export async function sendContactMessage(msg: { name: string; email: string; subject?: string; message: string; website?: string }) {
  await api('/contact', { method: 'POST', body: msg });
}

/* -------------------------------- Admin ------------------------------ */

export type AdminQuery = {
  page: number;
  pageSize: number;
  search?: string;
  categoryId?: string;
  state?: 'all' | 'draft' | 'published' | 'scheduled';
  sort?: 'newest' | 'oldest' | 'updated';
};

export async function adminListPosts(q: AdminQuery) {
  return api<{ posts: Blog[]; total: number }>('/admin/posts', { query: q });
}

export async function adminGetPost(id: string): Promise<Blog> {
  return (await api<{ post: Blog }>(`/admin/posts/${encodeURIComponent(id)}`)).post;
}

export type PostInput = Omit<Blog, 'id' | 'created_at' | 'updated_at' | 'category' | 'tags'>;

export async function adminSavePost(id: string | null, input: PostInput, tagNames: string[]): Promise<string> {
  const body = { ...input, slug: slugify(input.slug || input.title), tags: tagNames };
  const r = id
    ? await api<{ id: string }>(`/admin/posts/${encodeURIComponent(id)}`, { method: 'PUT', body })
    : await api<{ id: string }>('/admin/posts', { method: 'POST', body });
  return r.id;
}

export async function adminSetStatus(id: string, status: 'draft' | 'published') {
  await api(`/admin/posts/${encodeURIComponent(id)}/status`, { method: 'POST', body: { status } });
}

export async function adminDeletePost(id: string) {
  await api(`/admin/posts/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function adminStats() {
  return api<{ total: number; published: number; drafts: number; scheduled: number; categories: number; tags: number; unread: number }>('/admin/stats');
}

export async function adminRecentActivity() {
  return (await api<{ items: Pick<Blog, 'id' | 'title' | 'status' | 'published_at' | 'updated_at' | 'created_at'>[] }>('/admin/activity')).items;
}

/* Categories */
export async function adminCategoriesWithCounts() {
  return (await api<{ categories: (Category & { postCount: number })[] }>('/admin/categories')).categories;
}
export async function adminSaveCategory(id: string | null, input: { name: string; slug: string; description: string }) {
  const body = { ...input, slug: slugify(input.slug || input.name) };
  if (id) await api(`/admin/categories/${encodeURIComponent(id)}`, { method: 'PUT', body });
  else await api('/admin/categories', { method: 'POST', body });
}
export async function adminDeleteCategory(id: string) {
  await api(`/admin/categories/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

/* Tags */
export async function listTags(): Promise<(Tag & { postCount: number })[]> {
  return (await api<{ tags: (Tag & { postCount: number })[] }>('/admin/tags')).tags;
}
export async function adminSaveTag(id: string | null, input: { name: string; slug: string }) {
  const body = { ...input, slug: slugify(input.slug || input.name) };
  if (id) await api(`/admin/tags/${encodeURIComponent(id)}`, { method: 'PUT', body });
  else await api('/admin/tags', { method: 'POST', body });
}
export async function adminDeleteTag(id: string) {
  await api(`/admin/tags/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

/* Media: `path` is what gets stored in posts (relative, e.g. uploads/2026/12/x.jpg); `url` is for display. */
export type MediaItem = { name: string; path: string; url: string; size: number; updated_at: string };

export async function listMedia(): Promise<MediaItem[]> {
  const r = await api<{ items: MediaItem[] }>('/admin/media');
  return r.items.map((m) => ({ ...m, url: `${mediaUrl(m.path)}?v=${encodeURIComponent(m.updated_at)}` }));
}

function checkImage(file: File) {
  if (!file.type.startsWith('image/')) throw new Error('Only image files can be uploaded.');
  if (file.size > 5 * 1024 * 1024) throw new Error('Images must be 5 MB or smaller.');
}

/** Uploads a new image (or replaces `replacePath` in place) and returns its stored path. */
export async function uploadMedia(file: File, replacePath?: string): Promise<string> {
  checkImage(file);
  const form = new FormData();
  form.append('file', file);
  if (replacePath) form.append('path', replacePath);
  const r = await api<{ path: string }>(replacePath ? '/admin/media/replace' : '/admin/media', { method: 'POST', form });
  return r.path;
}

export async function removeMedia(path: string) {
  await api('/admin/media', { method: 'DELETE', body: { path } });
}

/* Messages */
export async function adminListMessages(): Promise<ContactMessage[]> {
  return (await api<{ messages: ContactMessage[] }>('/admin/messages')).messages;
}
export async function adminMarkMessage(id: string, is_read: boolean) {
  await api(`/admin/messages/${encodeURIComponent(id)}`, { method: 'PATCH', body: { is_read } });
}
export async function adminDeleteMessage(id: string) {
  await api(`/admin/messages/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
