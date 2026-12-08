import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { adminDeletePost, adminListPosts, adminSetStatus, listCategories, type AdminQuery } from '../lib/blog';
import type { Blog, Category } from '../lib/types';
import { errorMessage, formatDate, postState } from '../lib/utils';
import { PageHeader, StatusBadge, useConfirm, useToast } from './ui';
import { Spinner } from '../components/States';

const PAGE_SIZE = 15;

export default function Posts() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page') || 1);
  const state = (params.get('state') || 'all') as NonNullable<AdminQuery['state']>;
  const categoryId = params.get('category') || '';
  const sort = (params.get('sort') || 'updated') as NonNullable<AdminQuery['sort']>;
  const search = params.get('q') || '';

  const [term, setTerm] = useState(search);
  const [posts, setPosts] = useState<Blog[]>([]);
  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const toast = useToast();
  const confirm = useConfirm();

  const update = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in patch)) next.delete('page');
    setParams(next, { replace: true });
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const r = await adminListPosts({ page, pageSize: PAGE_SIZE, state, categoryId: categoryId || undefined, sort, search });
      setPosts(r.posts);
      setTotal(r.total);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [page, state, categoryId, sort, search]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { listCategories().then(setCategories).catch(() => {}); }, []);
  useEffect(() => {
    const id = setTimeout(() => { if (term !== search) update({ q: term.trim() }); }, 350);
    return () => clearTimeout(id);
  }, [term]); // eslint-disable-line react-hooks/exhaustive-deps

  async function toggle(p: Blog) {
    const toPublish = p.status !== 'published';
    try {
      await adminSetStatus(p.id, toPublish ? 'published' : 'draft');
      toast(toPublish ? `“${p.title}” published` : `“${p.title}” moved to drafts`);
      load();
    } catch (e) { toast(errorMessage(e), 'error'); }
  }

  async function remove(p: Blog) {
    const ok = await confirm({ title: 'Delete this post?', body: `“${p.title}” will be permanently deleted. This cannot be undone.`, confirmLabel: 'Delete post', danger: true });
    if (!ok) return;
    try {
      await adminDeletePost(p.id);
      toast('Post deleted');
      load();
    } catch (e) { toast(errorMessage(e), 'error'); }
  }

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <PageHeader title="Posts" subtitle={`${total} ${total === 1 ? 'post' : 'posts'}`}
        actions={<Link to="/admin/posts/new" className="a-btn a-btn--primary">+ New post</Link>} />

      <div className="a-toolbar">
        <input type="search" className="a-input" placeholder="Search by title…" aria-label="Search posts" value={term} onChange={(e) => setTerm(e.target.value)} />
        <select className="a-input" aria-label="Filter by category" value={categoryId} onChange={(e) => update({ category: e.target.value })}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="a-input" aria-label="Filter by status" value={state} onChange={(e) => update({ state: e.target.value === 'all' ? '' : e.target.value })}>
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="scheduled">Scheduled</option>
          <option value="draft">Drafts</option>
        </select>
        <select className="a-input" aria-label="Sort" value={sort} onChange={(e) => update({ sort: e.target.value === 'updated' ? '' : e.target.value })}>
          <option value="updated">Recently updated</option>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      {error && <p className="a-error" role="alert">{error} <button className="a-btn a-btn--sm" onClick={load}>Retry</button></p>}

      <div className="a-table-wrap">
        {loading ? <div className="a-center"><Spinner /></div> : posts.length === 0 ? (
          <div className="a-empty">
            <p>{search || state !== 'all' || categoryId ? 'No posts match these filters.' : 'No posts yet.'}</p>
            <Link to="/admin/posts/new" className="a-btn a-btn--primary">Create a post</Link>
          </div>
        ) : (
          <table className="a-table">
            <thead>
              <tr><th>Title</th><th>Category</th><th>Status</th><th>Date</th><th><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {posts.map((p) => {
                const st = postState(p);
                return (
                  <tr key={p.id}>
                    <td>
                      <Link to={`/admin/posts/${p.id}`} className="a-table__title">{p.title}</Link>
                      {p.is_featured && <span className="a-badge a-badge--feature">Featured</span>}
                      <div className="a-muted a-small">/blog/{p.slug}</div>
                    </td>
                    <td>{p.category?.name ?? <span className="a-muted">—</span>}</td>
                    <td><StatusBadge state={st} /></td>
                    <td className="a-nowrap">{formatDate(st === 'draft' ? p.updated_at : p.published_at)}</td>
                    <td className="a-row-actions">
                      <Link to={`/admin/posts/${p.id}`} className="a-btn a-btn--sm">Edit</Link>
                      <button className="a-btn a-btn--sm" onClick={() => toggle(p)}>{p.status === 'published' ? 'Unpublish' : 'Publish'}</button>
                      <button className="a-btn a-btn--sm a-btn--danger-text" onClick={() => remove(p)}>Delete</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {pages > 1 && (
        <nav className="a-pagination" aria-label="Pagination">
          <button className="a-btn a-btn--sm" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })}>← Previous</button>
          <span>Page {page} of {pages}</span>
          <button className="a-btn a-btn--sm" disabled={page >= pages} onClick={() => update({ page: String(page + 1) })}>Next →</button>
        </nav>
      )}
    </>
  );
}
