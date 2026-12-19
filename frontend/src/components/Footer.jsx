import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import BrandLogo from './BrandLogo';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__grid">
          <div>
            <BrandLogo light />
            <p className="site-footer__about">
              An editorial real-estate marketplace and property management platform connecting home
              seekers, owners, and administrators across Maharashtra.
            </p>
          </div>

          <div>
            <h3>Explore</h3>
            <ul>
              <li><Link to="/properties">All Properties</Link></li>
              <li><Link to="/properties?listingType=buy">Properties to Buy</Link></li>
              <li><Link to="/properties?listingType=rent">Properties to Rent</Link></li>
              <li><Link to="/properties?propertyType=villa">Villas &amp; Bungalows</Link></li>
              <li><Link to="/properties?propertyType=apartment">Apartments</Link></li>
            </ul>
          </div>

          <div>
            <h3>Maharashtra Cities</h3>
            <ul>
              <li><Link to="/properties?location=Pune">Pune</Link></li>
              <li><Link to="/properties?location=Mumbai">Mumbai</Link></li>
              <li><Link to="/properties?location=Nashik">Nashik</Link></li>
              <li><Link to="/properties?location=Ahilyanagar">Ahilyanagar</Link></li>
              <li><Link to="/properties?location=Nagpur">Nagpur</Link></li>
            </ul>
          </div>

          <div>
            <h3>Contact</h3>
            <ul>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <MapPin size={14} aria-hidden="true" style={{ color: '#e4b59e', flexShrink: 0 }} />
                <span>Koregaon Park, Pune 411001, Maharashtra</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <Phone size={14} aria-hidden="true" style={{ color: '#e4b59e', flexShrink: 0 }} />
                <span>+91 20 6720 4800</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <Mail size={14} aria-hidden="true" style={{ color: '#e4b59e', flexShrink: 0 }} />
                <span>namaste@estatehub.in</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="site-footer__bottom">
          <span>&copy; {new Date().getFullYear()} EstateHub India. All rights reserved.</span>
          <span>Find a Place That Feels Like Home.</span>
        </div>
      </div>
    </footer>
  );
}
