import { skillGroups } from '../data/site';
import { SectionHead } from '../components/SectionHead';
import { Reveal } from '../components/Reveal';

export function Skills() {
  return (
    <section id="skills" className="section skills" aria-labelledby="skills-title">
      <div className="container">
        <SectionHead index="03" label="Skills & Expertise" id="skills-title"
          title={<>A toolkit chosen for <em>craft</em>, not for buzzwords.</>} />
        <div className="skills__grid">
          {skillGroups.map((g, i) => (
            <Reveal key={g.title} className="skill-group" delay={i * 60}>
              <p className="skill-group__n mono">{String(i + 1).padStart(2, '0')}</p>
              <h3 className="skill-group__title serif">{g.title}</h3>
              <ul className="chips">
                {g.items.map((s) => <li key={s}>{s}</li>)}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
