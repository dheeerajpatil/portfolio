import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from './auth';
import { Icon } from '../components/Icon';
import { cx } from '../lib/utils';

const NAV = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/posts', label: 'Posts' },
  { to: '/admin/posts/new', label: 'New post' },
  { to: '/admin/categories', label: 'Categories' },
  { to: '/admin/tags', label: 'Tags' },
  { to: '/admin/media', label: 'Media' },
  { to: '/admin/messages', label: 'Messages' },
];

export function AdminLayout() {
  const { session, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  return (
    <div className={cx('a-shell', open && 'nav-open')}>
      <aside className="a-side" aria-label="Admin">
        <Link to="/admin" className="a-brand"><span className="serif">dk</span> Studio CMS</Link>
        <nav>
          <ul>
            {NAV.map((n) => (
              <li key={n.to}>
                <NavLink to={n.to} end={n.end ?? n.to === '/admin/posts'} onClick={() => setOpen(false)}>{n.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="a-side__foot">
          <a href={import.meta.env.BASE_URL} target="_blank" rel="noopener noreferrer">View website <Icon name="arrow-up-right" size={14} /></a>
          <p className="a-side__user" title={session?.user.email}>{session?.user.email}</p>
          <button className="a-btn a-btn--block" onClick={signOut}>Log out</button>
        </div>
      </aside>
      <div className="a-main">
        <div className="a-topbar">
          <button className="a-btn a-btn--icon" aria-expanded={open} aria-label="Toggle navigation" onClick={() => setOpen((o) => !o)}>
            <Icon name={open ? 'close' : 'menu'} />
          </button>
          <span>Studio CMS</span>
        </div>
        <main className="a-content" id="main"><Outlet /></main>
      </div>
      {open && <div className="a-scrim" onClick={() => setOpen(false)} />}
    </div>
  );
}
