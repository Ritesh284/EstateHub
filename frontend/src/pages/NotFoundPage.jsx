import { Link } from 'react-router-dom';
import { ArrowLeft, Home } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="not-found">
      <div className="not-found__code">404</div>
      <h1 style={{ fontSize: '1.85rem', marginTop: '0.75rem' }}>Page not found</h1>
      <p style={{ color: 'var(--text-muted)', maxWidth: 460, marginTop: '0.5rem' }}>
        The page you are looking for might have been moved, deleted, or does not exist.
      </p>
      <div style={{ display: 'flex', gap: '0.85rem', marginTop: '1.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link to="/" className="btn btn--primary">
          <Home size={16} aria-hidden="true" />
          Back to Home
        </Link>
        <Link to="/properties" className="btn btn--outline">
          <ArrowLeft size={16} aria-hidden="true" />
          Browse Properties
        </Link>
      </div>
    </div>
  );
}
