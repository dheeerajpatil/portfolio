import { Link } from 'react-router-dom';
import { useSeo } from '../lib/seo';

export default function NotFound() {
  useSeo({ title: 'Page not found', noindex: true, path: location.pathname });
  return (
    <div className="page container not-found">
      <p className="mono signal">Error 404</p>
      <h1 className="serif">This page took a <em>different</em> route.</h1>
      <p>The page you’re looking for doesn’t exist or has moved.</p>
      <div className="hero__actions">
        <Link to="/" className="btn btn--signal">Back to home</Link>
        <Link to="/work" className="btn btn--outline">See my work</Link>
      </div>
    </div>
  );
}
