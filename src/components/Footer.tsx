import { Link } from 'react-router-dom';
import { profile, socials } from '../data/site';
import { Icon } from './Icon';

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__cta">
          <p className="mono">Have a project in mind?</p>
          <Link to="/#contact" className="site-footer__big serif">
            <span>Let’s build it <em>well</em>.</span> <Icon name="arrow-up-right" size={48} />
          </Link>
        </div>

        <div className="site-footer__grid">
          <div>
            <p className="site-footer__brand serif">Dheeraj Kumar</p>
            <p className="muted-night">Frontend developer &amp; web designer crafting responsive, considered websites since 2015.</p>
          </div>
          <nav aria-label="Footer">
            <p className="mono">Explore</p>
            <ul>
              <li><Link to="/#about">About</Link></li>
              <li><Link to="/#experience">Experience</Link></li>
              <li><Link to="/work">Work</Link></li>
              <li><Link to="/#services">Services</Link></li>
              <li><Link to="/blog">Blog</Link></li>
              <li><Link to="/#contact">Contact</Link></li>
            </ul>
          </nav>
          <div>
            <p className="mono">Elsewhere</p>
            <ul>
              {socials.map((s) => (
                <li key={s.label}><a href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mono">Contact</p>
            <ul>
              <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
              {profile.phones.map((p) => (
                <li key={p}><a href={`tel:${p.replace(/\s/g, '')}`}>{p}</a></li>
              ))}
              <li className="muted-night">{profile.location}</li>
            </ul>
          </div>
        </div>

        <div className="site-footer__base">
          <p>© {year} Dheeraj Kumar. All rights reserved.</p>
          <button className="to-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            Back to top <Icon name="arrow-up" size={16} />
          </button>
        </div>
      </div>
    </footer>
  );
}
