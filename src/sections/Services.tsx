import { useState } from 'react';
import { Link } from 'react-router-dom';
import { services } from '../data/site';
import { SectionHead } from '../components/SectionHead';
import { Icon } from '../components/Icon';
import { cx } from '../lib/utils';

/** Index-style service list: titles on the left, the selected service's detail on the right. */
export function Services() {
  const [active, setActive] = useState(0);
  const s = services[active];
  return (
    <section id="services" className="section services" aria-labelledby="services-title">
      <div className="container">
        <SectionHead index="05" label="Services" id="services-title"
          title={<>How I can help your <em>business</em> on the web.</>} />

        <div className="services__layout">
          <ol className="service-index" role="tablist" aria-label="Services" aria-orientation="vertical">
            {services.map((srv, i) => (
              <li key={srv.title} role="presentation">
                <button role="tab" id={`srv-tab-${i}`} aria-selected={i === active} aria-controls="srv-panel"
                  tabIndex={i === active ? 0 : -1}
                  className={cx('service-index__btn', i === active && 'is-active')}
                  onClick={() => setActive(i)} onMouseEnter={() => setActive(i)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                      e.preventDefault();
                      const next = (i + (e.key === 'ArrowDown' ? 1 : -1) + services.length) % services.length;
                      setActive(next);
                      document.getElementById(`srv-tab-${next}`)?.focus();
                    }
                  }}>
                  <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                  <span className="service-index__title">{srv.title}</span>
                  <Icon name="arrow-right" size={18} />
                </button>
              </li>
            ))}
          </ol>

          <div id="srv-panel" role="tabpanel" aria-labelledby={`srv-tab-${active}`} className="service-panel" key={active}>
            <p className="service-panel__n serif">{String(active + 1).padStart(2, '0')}</p>
            <h3 className="service-panel__title serif">{s.title}</h3>
            <p className="service-panel__text">{s.text}</p>
            <div className="service-panel__cols">
              <div>
                <p className="mono muted">Deliverables</p>
                <ul className="tick-list">{s.deliverables.map((d) => <li key={d}><Icon name="check" size={16} /> {d}</li>)}</ul>
              </div>
              <div>
                <p className="mono muted">Typical tools</p>
                <ul className="chips chips--sm">{s.tech.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
            </div>
            <Link to="/#contact" className="btn btn--signal">Discuss this service <Icon name="arrow-up-right" size={16} /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
