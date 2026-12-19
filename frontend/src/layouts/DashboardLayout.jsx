import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, LogOut, Menu, X } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function DashboardLayout({
  title,
  roleLabel,
  theme = 'forest', // 'forest' | 'charcoal'
  navItems,
  activeTab,
  onTabChange,
  topbarAction = null,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    toast.info('You have been signed out.');
    logout();
    navigate('/', { replace: true });
  };

  const handleNavClick = (item) => {
    if (item.onClick) {
      item.onClick();
    } else {
      onTabChange(item.id);
    }
    setSidebarOpen(false);
  };

  return (
    <div className="dashboard-shell">
      <div
        className={`dashboard-backdrop ${sidebarOpen ? 'dashboard-backdrop--open' : ''}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      <aside
        className={`dashboard-sidebar ${theme === 'charcoal' ? 'dashboard-sidebar--charcoal' : ''} ${
          sidebarOpen ? 'dashboard-sidebar--open' : ''
        }`}
        aria-label={`${roleLabel} navigation`}
      >
        <div className="dashboard-sidebar__brand">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <BrandLogo light />
            <button
              type="button"
              className="dashboard-mobile-btn"
              style={{ borderColor: 'rgba(247,245,239,0.22)', color: '#F7F5EF' }}
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <span className="dashboard-role-badge">{roleLabel}</span>
        </div>

        <nav className="dashboard-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`dashboard-nav__item ${active ? 'dashboard-nav__item--active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => handleNavClick(item)}
              >
                <Icon size={17} aria-hidden="true" />
                <span>{item.label}</span>
                {typeof item.count === 'number' && (
                  <span className="dashboard-nav__count">{item.count}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="dashboard-sidebar__footer">
          <Link to="/" className="dashboard-nav__item">
            <ArrowLeft size={17} aria-hidden="true" />
            <span>Back to Website</span>
          </Link>
          <button type="button" onClick={handleLogout} className="dashboard-nav__item">
            <LogOut size={17} aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="dashboard-topbar__left">
            <button
              type="button"
              className="dashboard-mobile-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar navigation"
            >
              <Menu size={19} aria-hidden="true" />
            </button>
            <h1>{title}</h1>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {topbarAction}
            <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', lineHeight: 1.28 }}>
              <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                {user?.name}
              </span>
              <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                {user?.email}
              </span>
            </div>
          </div>
        </header>

        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
