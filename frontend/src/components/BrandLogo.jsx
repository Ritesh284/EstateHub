import { Home } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function BrandLogo({ light = false, to = '/' }) {
  return (
    <Link to={to} className={`brand ${light ? 'brand--light' : ''}`} aria-label="EstateHub home">
      <span className="brand__mark" aria-hidden="true">
        <Home size={20} strokeWidth={2.3} />
      </span>
      <span>
        Estate<span className="brand__accent">Hub</span>
      </span>
    </Link>
  );
}
