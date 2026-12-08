import { asset, cx } from '../lib/utils';
import type { ProjectImage } from '../data/projects';

/** Presents a screenshot inside a minimal device frame (browser, phone or print sheet). */
export function BrowserFrame({ image, label, eager, className }: { image: ProjectImage; label?: string; eager?: boolean; className?: string }) {
  const kind = image.kind ?? 'desktop';
  return (
    <figure className={cx('frame', `frame--${kind}`, className)}>
      {kind === 'desktop' && (
        <div className="frame__bar" aria-hidden="true">
          <span /><span /><span />
          {label && <em className="frame__url mono">{label}</em>}
        </div>
      )}
      <div className="frame__screen">
        <img src={asset(image.src)} alt={image.alt} loading={eager ? 'eager' : 'lazy'} decoding="async" width={920} height={820} />
      </div>
    </figure>
  );
}
