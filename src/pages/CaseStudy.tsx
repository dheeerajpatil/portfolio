import { Link, useParams } from 'react-router-dom';
import { getProject, projects } from '../data/projects';
import { useSeo } from '../lib/seo';
import { asset } from '../lib/utils';
import { BrowserFrame } from '../components/BrowserFrame';
import { Icon } from '../components/Icon';
import { Reveal } from '../components/Reveal';
import { CoverPlaceholder } from '../components/CoverPlaceholder';
import NotFound from './NotFound';

export default function CaseStudy() {
  const { slug = '' } = useParams();
  const p = getProject(slug);
  useSeo({ title: p?.seo?.title ?? (p ? `${p.name}: Case Study` : 'Project not found'), absoluteTitle: Boolean(p?.seo), description: p?.seo?.description ?? p?.summary, image: p?.cover?.src, path: `/work/${slug}`, noindex: !p });
  if (!p) return <NotFound />;

  const idx = projects.indexOf(p);
  const next = projects[(idx + 1) % projects.length];

  // Only sections with real content are rendered, numbered in order.
  const sections = [
    { key: 'Background', body: p.background },
    { key: 'Objective', body: p.objective },
    { key: 'Challenge', body: p.challenge },
    { key: 'Design approach', body: p.designApproach },
    { key: 'Development approach', body: p.developmentApproach },
    { key: 'Outcome', body: p.outcome },
  ].filter((s) => s.body);

  return (
    <article className="page case">
      <header className="case__hero container">
        <p className="mono"><Link to="/">Home</Link> / <Link to="/work">Work</Link> / {p.name}</p>
        <p className="case__eyebrow mono signal">{p.category} · {p.industry}</p>
        <h1 className="case__title serif">{p.name}</h1>
        <p className="case__tagline serif">{p.tagline}</p>
      </header>

      <div className="container">
        <Reveal className="case__cover">
          {p.cover ? <BrowserFrame image={p.cover} label={p.links?.[0]?.label} eager /> : <CoverPlaceholder project={p} wide />}
        </Reveal>

        <div className="case__layout">
          <aside className="case__meta" aria-label="Project details">
            <dl className="meta-table meta-table--stack">
              <div><dt>Client</dt><dd>{p.client}</dd></div>
              <div><dt>Project type</dt><dd>{p.type}</dd></div>
              <div><dt>Industry</dt><dd>{p.industry}</dd></div>
              <div><dt>My role</dt><dd>{p.role}</dd></div>
              {p.year && <div><dt>Year</dt><dd>{p.year}</dd></div>}
              <div><dt>Technologies</dt><dd><ul className="chips chips--sm">{p.tech.map((t) => <li key={t}>{t}</li>)}</ul></dd></div>
              {p.tags && <div><dt>Tags</dt><dd><ul className="chips chips--sm">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul></dd></div>}
            </dl>
            {p.links && p.links.length > 0 && (
              <div className="case__links">
                {p.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="btn btn--signal btn--block">
                    Visit {l.label} <Icon name="arrow-up-right" size={16} />
                  </a>
                ))}
              </div>
            )}
          </aside>

          <div className="case__body">
            <section className="case__section">
              <h2 className="case__h mono"><span>01</span> Overview</h2>
              <p className="case__lead serif">{p.overview ?? p.summary}</p>
            </section>

            <section className="case__section">
              <h2 className="case__h mono"><span>02</span> My role</h2>
              <p>{p.role}.</p>
              <ul className="tick-list">
                {p.responsibilities.map((r) => <li key={r}><Icon name="check" size={16} /> {r}</li>)}
              </ul>
            </section>

            {sections.map((s, i) => (
              <section key={s.key} className="case__section">
                <h2 className="case__h mono"><span>{String(i + 3).padStart(2, '0')}</span> {s.key}</h2>
                <p>{s.body}</p>
              </section>
            ))}

            {p.features && (
              <section className="case__section">
                <h2 className="case__h mono"><span>{String(sections.length + 3).padStart(2, '0')}</span> Key features</h2>
                <ul className="feature-list">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
              </section>
            )}
          </div>
        </div>

        {p.gallery && p.gallery.length > 0 && (
          <section className="case__gallery" aria-label={p.galleryTitle ?? 'Project gallery'}>
            {p.galleryTitle && <h2 className="case__h mono case__gallery-title"><span>—</span> {p.galleryTitle}</h2>}
            {p.gallery.map((g) => (
              <Reveal key={g.src}><BrowserFrame image={g} /></Reveal>
            ))}
          </section>
        )}
      </div>

      <nav className="next-project" aria-label="Next project">
        <Link to={`/work/${next.slug}`} className="container next-project__link">
          <span className="mono">Next project</span>
          <span className="next-project__name serif">{next.name} <Icon name="arrow-right" size={40} /></span>
          {next.cover && <img src={asset(next.cover.src)} alt="" loading="lazy" />}
        </Link>
      </nav>
    </article>
  );
}
