import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LayoutDashboard, LogOut } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getDashboardPathByRole } from '../services/formatters';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    toast.info('You have been signed out.');
    navigate('/');
  };

  const dashboardPath = user ? getDashboardPathByRole(user.role) : '/login';
  const initials = user?.name
    ? user.name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'U';

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <BrandLogo />

        <nav className="site-nav" aria-label="Primary">
          <NavLink to="/" end className="site-nav__link">
            Home
          </NavLink>
          <NavLink to="/properties" className="site-nav__link">
            Properties
          </NavLink>
          <Link to="/properties?listingType=buy" className="site-nav__link">
            Buy
          </Link>
          <Link to="/properties?listingType=rent" className="site-nav__link">
            Rent
          </Link>
        </nav>

        <div className="site-header__actions">
          {isAuthenticated ? (
            <>
              <Link to={dashboardPath} className="user-pill">
                <span className="user-pill__avatar" aria-hidden="true">
                  {initials}
                </span>
                <span>{user.name.split(' ')[0]}</span>
              </Link>
              <Link to={dashboardPath} className="btn btn--primary btn--sm">
                <LayoutDashboard size={15} aria-hidden="true" />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="btn btn--ghost btn--sm"
                aria-label="Sign out"
              >
                <LogOut size={15} aria-hidden="true" />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn--ghost btn--sm">
                Sign In
              </Link>
              <Link to="/register" className="btn btn--primary btn--sm">
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-menu"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
        </button>
      </div>

      {menuOpen && (
        <nav id="mobile-nav-menu" className="mobile-menu" aria-label="Mobile navigation">
          <NavLink to="/" end className="site-nav__link" onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/properties" className="site-nav__link" onClick={closeMenu}>
            All Properties
          </NavLink>
          <Link to="/properties?listingType=buy" className="site-nav__link" onClick={closeMenu}>
            Buy Properties
          </Link>
          <Link to="/properties?listingType=rent" className="site-nav__link" onClick={closeMenu}>
            Rent Properties
          </Link>

          <div className="mobile-menu__divider" />

          <div className="mobile-menu__actions">
            {isAuthenticated ? (
              <>
                <Link to={dashboardPath} className="btn btn--primary btn--full" onClick={closeMenu}>
                  <LayoutDashboard size={16} aria-hidden="true" />
                  My Dashboard ({user.role})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn btn--outline btn--full"
                >
                  <LogOut size={16} aria-hidden="true" />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn--outline btn--full" onClick={closeMenu}>
                  Sign In
                </Link>
                <Link to="/register" className="btn btn--primary btn--full" onClick={closeMenu}>
                  Create Account
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
