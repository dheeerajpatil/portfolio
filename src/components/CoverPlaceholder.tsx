import type { Project } from '../data/projects';
import { cx } from '../lib/utils';

/**
 * Typographic stand-in for projects without a screenshot yet.
 * Replace by adding a `cover` image to the project in data/projects.ts.
 */
export function CoverPlaceholder({ project, wide }: { project: Project; wide?: boolean }) {
  return (
    <div className={cx('cover-ph', wide && 'cover-ph--wide')} role="img" aria-label={project.coverAlt ?? `${project.name}: ${project.type}`}>
      <span className="cover-ph__meta mono">{project.category} · {project.industry}</span>
      <span className="cover-ph__name serif">{project.name}</span>
      <span className="cover-ph__tech mono">{project.tech.join(' · ')}</span>
    </div>
  );
}
