import type { ReactNode } from 'react';
import { cx } from '../lib/utils';

type Props = { index: string; label: string; title: ReactNode; intro?: ReactNode; tone?: 'light' | 'dark'; id?: string };

/** Editorial section header: numbered label on the left, statement heading on the right. */
export function SectionHead({ index, label, title, intro, tone = 'light', id }: Props) {
  return (
    <header className={cx('section-head', tone === 'dark' && 'section-head--dark')}>
      <p className="section-head__label mono">
        <span className="section-head__index">({index})</span> {label}
      </p>
      <div className="section-head__body">
        <h2 className="section-head__title" id={id}>{title}</h2>
        {intro && <div className="section-head__intro">{intro}</div>}
      </div>
    </header>
  );
}
