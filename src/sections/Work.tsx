import { Link } from 'react-router-dom';
import { projects } from '../data/projects';
import { SectionHead } from '../components/SectionHead';
import { BrowserFrame } from '../components/BrowserFrame';
import { Reveal } from '../components/Reveal';
import { Icon } from '../components/Icon';
import { CoverPlaceholder } from '../components/CoverPlaceholder';

export function Work() {
  const featured = projects.filter((p) => p.featured);
  return (
    <section id="work" className="section section--dark work" aria-labelledby="work-title">
      <div className="container">
        <SectionHead tone="dark" index="04" label="Selected Work" id="work-title"
          title={<>Projects where the details <em>carried</em> the outcome.</>}
          intro={<p>A few recent websites I designed and built, from WordPress platforms to React frontends. Each one has a short case study.</p>} />

        <div className="work-list">
          {featured.map((p, i) => (
            <Reveal as="article" key={p.slug} className="work-row">
              <Link to={`/work/${p.slug}`} className="work-row__media" aria-label={`${p.name} case study`}>
                {p.cover ? <BrowserFrame image={p.cover} label={p.links?.[0]?.label} /> : <CoverPlaceholder project={p} />}
              </Link>
              <div className="work-row__info">
                <p className="work-row__n mono">P.{String(i + 1).padStart(2, '0')} · {p.category}</p>
                <h3 className="work-row__title serif"><Link to={`/work/${p.slug}`}>{p.name}</Link></h3>
                <p className="work-row__tagline">{p.tagline}</p>
                <dl className="meta-table">
                  <div><dt>Client</dt><dd>{p.client}</dd></div>
                  <div><dt>Type</dt><dd>{p.type}</dd></div>
                  <div><dt>Role</dt><dd>{p.role}</dd></div>
                  <div><dt>Stack</dt><dd>{p.tech.join(', ')}</dd></div>
                </dl>
                <div className="work-row__links">
                  <Link to={`/work/${p.slug}`} className="btn btn--light btn--sm">View case study <Icon name="arrow-right" size={16} /></Link>
                  {p.links?.[0] && (
                    <a href={p.links[0].href} target="_blank" rel="noopener noreferrer" className="link-arrow link-arrow--light">
                      Live site <Icon name="arrow-up-right" size={14} />
                    </a>
                  )}
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="work__more">
          <Link to="/work" className="btn btn--outline-light">All {projects.length} projects <Icon name="arrow-right" size={16} /></Link>
        </div>
      </div>
    </section>
  );
}
