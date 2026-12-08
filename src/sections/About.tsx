import { about } from '../data/site';
import { SectionHead } from '../components/SectionHead';
import { Reveal } from '../components/Reveal';
import { asset } from '../lib/utils';

export function About() {
  return (
    <section id="about" className="section about" aria-labelledby="about-title">
      <div className="container">
        <SectionHead index="01" label="About" id="about-title"
          title={<>Where design <em>meets</em> code, and both get the same attention.</>} />

        <div className="about__grid">
          <Reveal className="about__media">
            <img src={asset('images/studio.jpg')} alt="A calm, minimal design studio workspace with monitors and drafting tables" loading="lazy" width={960} height={640} />
            <p className="about__caption mono">Design → Figma → Code → Launch</p>
          </Reveal>
          <div className="about__copy">
            <Reveal as="p" className="about__lead serif">{about.lead}</Reveal>
            {about.paragraphs.map((p, i) => (
              <Reveal as="p" key={i} delay={i * 60}>{p}</Reveal>
            ))}
          </div>
        </div>

        <ol className="principles">
          {about.principles.map((p, i) => (
            <Reveal as="li" key={p.title} className="principle" delay={i * 80}>
              <span className="principle__n mono">0{i + 1}</span>
              <h3 className="principle__title">{p.title}</h3>
              <p>{p.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
