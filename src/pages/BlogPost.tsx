import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSeo } from '../lib/seo';
import { isBackendConfigured } from '../lib/config';
import { getPostBySlug, getRelatedPosts } from '../lib/blog';
import type { Blog } from '../lib/types';
import { errorMessage, mediaUrl } from '../lib/utils';
import { ArticleView } from '../components/ArticleView';
import { PostCard } from '../components/PostCard';
import { ErrorNote, Spinner } from '../components/States';
import NotFound from './NotFound';

export default function BlogPost() {
  const { slug = '' } = useParams();
  const [post, setPost] = useState<Blog | null | undefined>(undefined);
  const [related, setRelated] = useState<Blog[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isBackendConfigured) { setPost(null); return; }
    setPost(undefined);
    getPostBySlug(slug)
      .then(async (p) => {
        setPost(p);
        if (p) setRelated(await getRelatedPosts(p).catch(() => []));
      })
      .catch((e) => setError(errorMessage(e)));
  }, [slug]);

  useSeo({
    title: post?.seo_title || post?.title || 'Blog',
    description: post?.seo_description || post?.excerpt || undefined,
    image: post?.cover_image_url ? mediaUrl(post.cover_image_url) : null,
    path: `/blog/${slug}`,
    type: 'article',
    noindex: post === null,
  });

  const jsonLd = useMemo(() => post && JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.seo_description || post.excerpt,
    image: post.cover_image_url ? mediaUrl(post.cover_image_url) : undefined,
    datePublished: post.published_at,
    dateModified: post.updated_at,
    author: { '@type': 'Person', name: post.author_name },
  }), [post]);

  if (error) return <div className="page container"><ErrorNote message={error} /></div>;
  if (post === undefined) return <div className="page container page--center"><Spinner label="Loading article" /></div>;
  if (post === null) return <NotFound />;

  return (
    <div className="page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd || '' }} />
      <ArticleView post={post} />
      {related.length > 0 && (
        <aside className="container related" aria-labelledby="related-title">
          <h2 id="related-title" className="mono">Keep reading</h2>
          <div className="post-grid">{related.map((p) => <PostCard key={p.id} post={p} />)}</div>
        </aside>
      )}
      <div className="container article__back">
        <Link to="/blog" className="link-arrow">← All articles</Link>
      </div>
    </div>
  );
}
