import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useSeo } from '../lib/seo';
import { isBackendConfigured } from '../lib/config';
import { getFeaturedPost, listCategories, listPublishedPosts } from '../lib/blog';
import type { Blog, Category } from '../lib/types';
import { cx, errorMessage } from '../lib/utils';
import { PostCard } from '../components/PostCard';
import { EmptyState, ErrorNote, SkeletonCards } from '../components/States';
import { Icon } from '../components/Icon';

const PAGE_SIZE = 9;

export default function BlogIndex() {
  useSeo({ title: 'Blog', path: '/blog', description: 'Articles by Dheeraj Kumar on frontend development, web design, React, WordPress, UI/UX and freelancing.' });
  const [params, setParams] = useSearchParams();
  const category = params.get('category') ?? '';
  const q = params.get('q') ?? '';
  const [search, setSearch] = useState(q);

  const [categories, setCategories] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<Blog | null>(null);
  const [posts, setPosts] = useState<Blog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const filtered = Boolean(category || q);

  useEffect(() => {
    if (!isBackendConfigured) return;
    listCategories().then(setCategories).catch(() => {});
    getFeaturedPost().then(setFeatured).catch(() => {});
  }, []);

  const load = useCallback(async (pageNo: number) => {
    if (!isBackendConfigured) { setLoading(false); return; }
    setLoading(true);
    setError('');
    try {
      const r = await listPublishedPosts({ page: pageNo, pageSize: PAGE_SIZE, category: category || undefined, search: q || undefined });
      setPosts((prev) => (pageNo === 1 ? r.posts : [...prev, ...r.posts]));
      setTotal(r.total);
      setPage(pageNo);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [category, q]);

  useEffect(() => { load(1); }, [load]);

  // Debounce search input into the URL.
  useEffect(() => {
    const id = setTimeout(() => {
      if (search === q) return;
      const next = new URLSearchParams(params);
      if (search.trim()) next.set('q', search.trim()); else next.delete('q');
      setParams(next, { replace: true });
    }, 350);
    return () => clearTimeout(id);
  }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  const setCategory = (slug: string) => {
    const next = new URLSearchParams(params);
    if (slug) next.set('category', slug); else next.delete('category');
    setParams(next, { replace: true });
  };

  const showFeatured = !filtered && featured;
  const list = showFeatured ? posts.filter((p) => p.id !== featured!.id) : posts;

  return (
    <div className="page blog-page">
      <header className="page-hero container">
        <p className="mono"><Link to="/">Home</Link> / Blog</p>
        <h1 className="page-hero__title serif">The <em>journal</em></h1>
        <p className="page-hero__lead">Practical notes on frontend development, web design, WordPress, React and working as a freelance developer.</p>
      </header>

      <div className="container">
        {!isBackendConfigured ? (
          <EmptyState title="Articles are on their way.">
            <p>The first posts are being written. In the meantime, have a look at <Link to="/work">my recent work</Link>.</p>
          </EmptyState>
        ) : (
          <>
            <div className="blog-toolbar">
              <div className="filters" role="group" aria-label="Filter by category">
                <button className={cx('filter', !category && 'is-active')} aria-pressed={!category} onClick={() => setCategory('')}>All</button>
                {categories.map((c) => (
                  <button key={c.id} className={cx('filter', category === c.slug && 'is-active')} aria-pressed={category === c.slug} onClick={() => setCategory(c.slug)}>
                    {c.name}
                  </button>
                ))}
              </div>
              <label className="search">
                <Icon name="search" size={18} />
                <span className="sr-only">Search articles</span>
                <input type="search" placeholder="Search articles" value={search} onChange={(e) => setSearch(e.target.value)} />
              </label>
            </div>

            {showFeatured && (
              <div className="blog-featured">
                <p className="mono muted">Featured article</p>
                <PostCard post={featured!} variant="feature" />
              </div>
            )}

            {error && <ErrorNote message={error} onRetry={() => load(1)} />}

            {loading && page === 1 ? (
              <SkeletonCards count={6} />
            ) : list.length === 0 && !error && !showFeatured ? (
              <EmptyState title={filtered ? 'No articles match.' : 'No articles yet.'}>
                {filtered ? <p>Try a different category or search term.</p> : <p>New articles are coming soon. Check back shortly.</p>}
              </EmptyState>
            ) : (
              <>
                <p className="sr-only" aria-live="polite">{total} articles found</p>
                <div className="post-grid">{list.map((p) => <PostCard key={p.id} post={p} />)}</div>
              </>
            )}

            {posts.length < total && (
              <div className="load-more">
                <button className="btn btn--outline" onClick={() => load(page + 1)} disabled={loading}>
                  {loading ? 'Loading…' : 'Load more articles'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
