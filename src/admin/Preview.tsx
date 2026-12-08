import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { adminGetPost } from '../lib/blog';
import type { Blog } from '../lib/types';
import { errorMessage, postState } from '../lib/utils';
import { ArticleView } from '../components/ArticleView';
import { Spinner } from '../components/States';

/** Full-page preview of any post (including drafts) using the public article layout. */
export default function Preview() {
  const { id = '' } = useParams();
  const [post, setPost] = useState<Blog | null>(null);
  const [error, setError] = useState('');
  useEffect(() => { adminGetPost(id).then(setPost).catch((e) => setError(errorMessage(e))); }, [id]);

  if (error) return <p className="a-error">{error}</p>;
  if (!post) return <div className="a-center"><Spinner /></div>;
  return (
    <div className="site-scope a-fullpreview">
      <div className="a-preview-bar">
        <span>Preview · <strong>{postState(post)}</strong>. Visitors can’t see drafts or scheduled posts.</span>
        <Link to={`/admin/posts/${post.id}`}>Back to editor</Link>
      </div>
      <ArticleView post={post} />
    </div>
  );
}
