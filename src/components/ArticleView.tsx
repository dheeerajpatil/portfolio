import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import type { Blog } from '../lib/types';
import { renderMarkdown } from '../lib/markdown';
import { formatDate, mediaUrl } from '../lib/utils';

/** Shared by the public article page and the admin preview, so previews are exact. */
export function ArticleView({ post }: { post: Pick<Blog, 'title' | 'excerpt' | 'content' | 'cover_image_url' | 'cover_image_alt' | 'author_name' | 'published_at' | 'reading_minutes' | 'category' | 'tags'> }) {
  const html = useMemo(() => renderMarkdown(post.content), [post.content]);
  return (
    <article className="article">
      <header className="article__head container">
        <p className="article__meta mono">
          {post.category ? <Link to={`/blog?category=${post.category.slug}`} className="signal">{post.category.name}</Link> : <span>Article</span>}
          {post.published_at && <time dateTime={post.published_at}>{formatDate(post.published_at, { day: 'numeric', month: 'long', year: 'numeric' })}</time>}
          <span>{post.reading_minutes} min read</span>
        </p>
        <h1 className="article__title serif">{post.title}</h1>
        {post.excerpt && <p className="article__excerpt">{post.excerpt}</p>}
        <p className="article__author">By <strong>{post.author_name}</strong></p>
      </header>
      {post.cover_image_url && (
        <figure className="article__cover container">
          <img src={mediaUrl(post.cover_image_url)} alt={post.cover_image_alt || ''} />
        </figure>
      )}
      <div className="article__body prose container" dangerouslySetInnerHTML={{ __html: html }} />
      {post.tags && post.tags.length > 0 && (
        <div className="container article__tags">
          <ul className="chips chips--sm" aria-label="Tags">{post.tags.map((t) => <li key={t.id}>#{t.name}</li>)}</ul>
        </div>
      )}
    </article>
  );
}
