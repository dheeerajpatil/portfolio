import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SectionHead } from '../components/SectionHead';
import { PostCard } from '../components/PostCard';
import { SkeletonCards } from '../components/States';
import { Icon } from '../components/Icon';
import { isBackendConfigured } from '../lib/config';
import type { Blog } from '../lib/types';

/** Latest three articles. Hidden entirely when there are no published posts yet. */
export function BlogTeaser() {
  const [posts, setPosts] = useState<Blog[] | null>(null);

  useEffect(() => {
    if (!isBackendConfigured) { setPosts([]); return; }
    import('../lib/blog')
      .then((m) => m.listPublishedPosts({ pageSize: 3 }))
      .then((r) => setPosts(r.posts))
      .catch(() => setPosts([]));
  }, []);

  if (posts && posts.length === 0) return null;

  return (
    <section id="blog" className="section blog-teaser" aria-labelledby="blog-title">
      <div className="container">
        <SectionHead index="07" label="Journal" id="blog-title"
          title={<>Notes on frontend, design &amp; <em>freelancing</em>.</>}
          intro={<Link to="/blog" className="link-arrow">All articles <Icon name="arrow-right" size={14} /></Link>} />
        {posts ? (
          <div className="post-grid">
            {posts.map((p) => <PostCard key={p.id} post={p} />)}
          </div>
        ) : (
          <SkeletonCards />
        )}
      </div>
    </section>
  );
}
