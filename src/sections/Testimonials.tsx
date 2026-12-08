import { testimonials } from '../data/site';
import { SectionHead } from '../components/SectionHead';

/** Renders only when real testimonials exist in data/site.ts. */
export function Testimonials() {
  if (!testimonials.length) return null;
  return (
    <section id="testimonials" className="section testimonials" aria-labelledby="testimonials-title">
      <div className="container">
        <SectionHead index="—" label="Kind words" id="testimonials-title" title={<>What clients <em>say</em>.</>} />
        <div className="testimonials__grid">
          {testimonials.map((t) => (
            <figure key={t.name + t.quote.slice(0, 12)} className="quote">
              <blockquote className="serif">“{t.quote}”</blockquote>
              <figcaption>
                <strong>{t.name}</strong>
                {(t.role || t.company) && <span className="muted"> · {[t.role, t.company].filter(Boolean).join(', ')}</span>}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
