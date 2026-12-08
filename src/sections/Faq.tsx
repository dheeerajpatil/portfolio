import { useState } from 'react';
import { faqs } from '../data/site';
import { SectionHead } from '../components/SectionHead';
import { Icon } from '../components/Icon';
import { cx } from '../lib/utils';

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="section faq" aria-labelledby="faq-title">
      <div className="container faq__layout">
        <SectionHead index="08" label="FAQ" id="faq-title" title={<>Questions, <em>answered</em>.</>}
          intro={<p>Can’t find what you need? <a href="#contact">Send me a message</a>.</p>} />
        <div className="accordion">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q} className={cx('accordion__item', isOpen && 'is-open')}>
                <h3>
                  <button id={`faq-btn-${i}`} aria-expanded={isOpen} aria-controls={`faq-panel-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)} className="accordion__btn">
                    <span>{f.q}</span>
                    <Icon name="plus" size={20} className="accordion__icon" />
                  </button>
                </h3>
                <div id={`faq-panel-${i}`} role="region" aria-labelledby={`faq-btn-${i}`} className="accordion__panel">
                  <div><p>{f.a}</p></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
