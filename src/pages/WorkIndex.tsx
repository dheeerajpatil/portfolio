import { Link, useSearchParams } from 'react-router-dom';
import { projects, projectCategories } from '../data/projects';
import { useSeo } from '../lib/seo';
import { asset, cx } from '../lib/utils';
import { Icon } from '../components/Icon';
import { Reveal } from '../components/Reveal';
import { CoverPlaceholder } from '../components/CoverPlaceholder';

export default function WorkIndex() {
  useSeo({ title: 'Work', path: '/work', description: 'Selected website design and development projects by Dheeraj Kumar: WordPress, React, UI/UX and print design.' });
  const [params, setParams] = useSearchParams();
  const cat = params.get('category') ?? 'All';
  const list = cat === 'All' ? projects : projects.filter((p) => p.category === cat);

  return (
    <div className="page">
      <header className="page-hero container">
        <p className="mono"><Link to="/">Home</Link> / Work</p>
        <h1 className="page-hero__title serif">Selected <em>work</em></h1>
        <p className="page-hero__lead">Websites, interfaces and print pieces I’ve designed and built for organisations in wellness, engineering, healthcare, professional services and more.</p>
      </header>

      <div className="container">
        <div className="filters" role="group" aria-label="Filter projects by category">
          {projectCategories.map((c) => (
            <button key={c} className={cx('filter', c === cat && 'is-active')} aria-pressed={c === cat}
              onClick={() => setParams(c === 'All' ? {} : { category: c }, { replace: true })}>
              {c}
              <span className="filter__count">{c === 'All' ? projects.length : projects.filter((p) => p.category === c).length}</span>
            </button>
          ))}
        </div>

        <p className="sr-only" aria-live="polite">{list.length} projects shown</p>

        <ul className="project-grid">
          {list.map((p, i) => (
            <Reveal as="li" key={p.slug} className="project-card" delay={(i % 2) * 80}>
              <Link to={`/work/${p.slug}`} className="project-card__media">
                {p.cover ? <img src={asset(p.cover.src)} alt={p.cover.alt} loading="lazy" width={460} height={410} /> : <CoverPlaceholder project={p} />}
                <span className="project-card__view mono">View case study <Icon name="arrow-up-right" size={14} /></span>
              </Link>
              <div className="project-card__body">
                <p className="project-card__meta mono"><span>{p.category}</span><span>{p.type}</span></p>
                <h2 className="project-card__title serif"><Link to={`/work/${p.slug}`}>{p.name}</Link></h2>
                <p className="project-card__summary">{p.summary}</p>
                <ul className="chips chips--sm">{p.tech.map((t) => <li key={t}>{t}</li>)}</ul>
                <div className="project-card__links">
                  <Link to={`/work/${p.slug}`} className="link-arrow">Case study <Icon name="arrow-right" size={14} /></Link>
                  {p.links?.[0] && (
                    <a href={p.links[0].href} target="_blank" rel="noopener noreferrer" className="link-arrow">
                      Live site <Icon name="arrow-up-right" size={14} />
                    </a>
                  )}
                </div>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </div>
  );
}
