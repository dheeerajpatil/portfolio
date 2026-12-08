import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminRecentActivity, adminStats } from '../lib/blog';
import { errorMessage, formatDate, postState } from '../lib/utils';
import { PageHeader, StatusBadge } from './ui';
import { Spinner } from '../components/States';
import { useAuth } from './auth';

type Stats = Awaited<ReturnType<typeof adminStats>>;
type Activity = Awaited<ReturnType<typeof adminRecentActivity>>;

export default function Dashboard() {
  const { session } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<Activity>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([adminStats(), adminRecentActivity()])
      .then(([s, r]) => { setStats(s); setRecent(r); })
      .catch((e) => setError(errorMessage(e)));
  }, []);

  const cards = stats ? [
    { label: 'Total posts', value: stats.total, to: '/admin/posts' },
    { label: 'Published', value: stats.published, to: '/admin/posts?state=published' },
    { label: 'Drafts', value: stats.drafts, to: '/admin/posts?state=draft' },
    { label: 'Scheduled', value: stats.scheduled, to: '/admin/posts?state=scheduled' },
    { label: 'Categories', value: stats.categories, to: '/admin/categories' },
    { label: 'Tags', value: stats.tags, to: '/admin/tags' },
    { label: 'Unread messages', value: stats.unread, to: '/admin/messages' },
  ] : [];

  return (
    <>
      <PageHeader title="Dashboard" subtitle={`Signed in as ${session?.user.email ?? ''}`}
        actions={<Link to="/admin/posts/new" className="a-btn a-btn--primary">+ New post</Link>} />
      {error && <p className="a-error" role="alert">{error}</p>}
      {!stats && !error ? <Spinner /> : stats && (
        <>
          <div className="a-stats">
            {cards.map((c) => (
              <Link key={c.label} to={c.to} className="a-stat">
                <span className="a-stat__value">{c.value}</span>
                <span className="a-stat__label">{c.label}</span>
              </Link>
            ))}
          </div>

          <div className="a-two-col">
            <section className="a-panel">
              <h2>Recent activity</h2>
              {recent.length === 0 ? (
                <div className="a-empty">
                  <p>No posts yet.</p>
                  <Link to="/admin/posts/new" className="a-btn a-btn--primary">Write your first post</Link>
                </div>
              ) : (
                <ul className="a-activity">
                  {recent.map((r) => (
                    <li key={r.id}>
                      <Link to={`/admin/posts/${r.id}`}>{r.title}</Link>
                      <StatusBadge state={postState(r)} />
                      <span className="a-muted">
                        {r.created_at === r.updated_at ? 'Created' : 'Updated'} {formatDate(r.updated_at, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <section className="a-panel">
              <h2>Quick actions</h2>
              <ul className="a-quick">
                <li><Link to="/admin/posts/new">Write a new post</Link></li>
                <li><Link to="/admin/posts?state=draft">Continue a draft</Link></li>
                <li><Link to="/admin/media">Upload images</Link></li>
                <li><Link to="/admin/categories">Manage categories</Link></li>
                <li><Link to="/admin/tags">Manage tags</Link></li>
                <li><Link to="/admin/messages">Read messages</Link></li>
              </ul>
            </section>
          </div>
        </>
      )}
    </>
  );
}
