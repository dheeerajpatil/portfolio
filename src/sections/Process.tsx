import { processSteps } from '../data/site';
import { SectionHead } from '../components/SectionHead';
import { Reveal } from '../components/Reveal';

export function Process() {
  return (
    <section id="process" className="section section--tint process" aria-labelledby="process-title">
      <div className="container">
        <SectionHead index="06" label="Process" id="process-title"
          title={<>Four clear steps, from first call to <em>launch</em>.</>} />
        <ol className="process__steps">
          {processSteps.map((s, i) => (
            <Reveal as="li" key={s.n} className="step" delay={i * 90}>
              <span className="step__n serif">{s.n}</span>
              <h3 className="step__title">{s.title}</h3>
              <p>{s.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
