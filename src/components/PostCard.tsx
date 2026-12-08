import { Link } from 'react-router-dom';
import type { Blog } from '../lib/types';
import { cx, formatDate, mediaUrl } from '../lib/utils';

export function PostCard({ post, variant = 'default' }: { post: Blog; variant?: 'default' | 'feature' | 'row' }) {
  return (
    <article className={cx('post-card', `post-card--${variant}`)}>
      <Link to={`/blog/${post.slug}`} className="post-card__media" tabIndex={-1} aria-hidden="true">
        {post.cover_image_url ? (
          <img src={mediaUrl(post.cover_image_url)} alt="" loading="lazy" decoding="async" />
        ) : (
          <span className="post-card__placeholder serif">{post.title.charAt(0)}</span>
        )}
      </Link>
      <div className="post-card__body">
        <p className="post-card__meta mono">
          {post.category && <span className="signal">{post.category.name}</span>}
          <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at)}</time>
          <span>{post.reading_minutes} min read</span>
        </p>
        <h3 className="post-card__title serif">
          <Link to={`/blog/${post.slug}`}>{post.title}</Link>
        </h3>
        {post.excerpt && <p className="post-card__excerpt">{post.excerpt}</p>}
        <Link to={`/blog/${post.slug}`} className="link-arrow" aria-label={`Read more: ${post.title}`}>
          Read article <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
