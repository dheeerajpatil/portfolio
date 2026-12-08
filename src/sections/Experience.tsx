import { experience } from '../data/site';
import { SectionHead } from '../components/SectionHead';
import { Reveal } from '../components/Reveal';

export function Experience() {
  return (
    <section id="experience" className="section experience" aria-labelledby="experience-title">
      <div className="container">
        <SectionHead index="02" label="Experience" id="experience-title"
          title={<>A decade across agencies, IT companies and <em>independent</em> practice.</>}
          intro={<p>From training new developers to leading web design for a Boston-based brand agency, and now working directly with clients.</p>} />

        <ol className="timeline">
          {experience.map((job, i) => (
            <Reveal as="li" key={job.company + job.period} className="timeline__item" delay={i * 40}>
              <p className="timeline__period mono">
                {job.period}
                {job.current && <span className="badge badge--live">Now</span>}
              </p>
              <div className="timeline__main">
                <h3 className="timeline__role serif">{job.role}</h3>
                <p className="timeline__company">
                  {job.company}{job.location && <span className="muted"> · {job.location}</span>}
                </p>
              </div>
              <p className="timeline__desc">{job.description}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
