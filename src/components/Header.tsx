import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Icon } from './Icon';
import { cx } from '../lib/utils';

const NAV = [
  { id: 'home', label: 'Home', to: '/' },
  { id: 'about', label: 'About', to: '/#about' },
  { id: 'experience', label: 'Experience', to: '/#experience' },
  { id: 'skills', label: 'Skills', to: '/#skills' },
  { id: 'work', label: 'Work', to: '/#work' },
  { id: 'services', label: 'Services', to: '/#services' },
  { id: 'blog', label: 'Blog', to: '/blog' },
  { id: 'contact', label: 'Contact', to: '/#contact' },
];

function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState('home');
  useEffect(() => {
    if (!enabled) return;
    const ids = ['home', 'about', 'experience', 'skills', 'work', 'services', 'process', 'blog', 'faq', 'contact'];
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const id = e.target.id;
            setActive(id === 'process' ? 'services' : id === 'faq' ? 'contact' : id);
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [enabled]);
  return active;
}

export function Header() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const active = useActiveSection(isHome);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    if (!open) return;
    panel.current?.querySelector<HTMLElement>('a')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); menuBtn.current?.focus(); }
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('a, button');
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open]);

  const isActive = (id: string) =>
    isHome ? active === id : (id === 'blog' && pathname.startsWith('/blog')) || (id === 'work' && pathname.startsWith('/work'));

  return (
    <header className={cx('site-header', scrolled && 'is-scrolled', open && 'is-open')}>
      <div className="container site-header__inner">
        <Link to="/" className="brand" aria-label="Dheeraj Kumar, home">
          <span className="brand__mark serif">dk</span>
          <span className="brand__text">
            <strong>Dheeraj Kumar</strong>
            <span className="mono">Frontend · Web Design</span>
          </span>
        </Link>

        <nav className="site-nav" aria-label="Primary">
          <ul>
            {NAV.slice(1).map((n) => (
              <li key={n.id}>
                <Link to={n.to} className={cx('site-nav__link', isActive(n.id) && 'is-active')} aria-current={isActive(n.id) ? 'page' : undefined}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <Link to="/#contact" className="btn btn--signal btn--sm site-header__cta">
          Hire me <Icon name="arrow-up-right" size={16} />
        </Link>

        <button ref={menuBtn} className="menu-toggle" aria-expanded={open} aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}>
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          <Icon name={open ? 'close' : 'menu'} size={24} />
        </button>
      </div>

      <div id="mobile-menu" ref={panel} className="mobile-menu" hidden={!open}>
        <nav aria-label="Mobile">
          <ol>
            {NAV.map((n, i) => (
              <li key={n.id}>
                <NavLink to={n.to} onClick={() => setOpen(false)} className={cx(isActive(n.id) && 'is-active')}>
                  <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                  <span className="serif">{n.label}</span>
                </NavLink>
              </li>
            ))}
          </ol>
        </nav>
        <Link to="/#contact" className="btn btn--signal" onClick={() => setOpen(false)}>
          Hire me <Icon name="arrow-up-right" size={16} />
        </Link>
      </div>
    </header>
  );
}
