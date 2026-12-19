import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, LogIn } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiError } from '../services/api';
import { getDashboardPathByRole } from '../services/formatters';

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fromPath = location.state?.from?.pathname;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    try {
      setSubmitting(true);
      const user = await login({ email: email.trim(), password });
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      const ownDashboard = getDashboardPathByRole(user.role);
      const safeTarget =
        fromPath && !fromPath.startsWith('/dashboard/') ? fromPath : ownDashboard;
      navigate(safeTarget, { replace: true });
    } catch (err) {
      setError(getApiError(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <img
          src="/images/hero-maharashtra.jpg"
          alt="Contemporary Maharashtra residence"
          className="auth-visual__img"
        />
        <div className="auth-visual__overlay" aria-hidden="true" />
        <div className="auth-visual__content">
          <BrandLogo light />
          <h2>Welcome back to thoughtfully curated real estate.</h2>
          <p>
            Manage saved homes, follow owner inquiries, and oversee verified properties across
            Maharashtra.
          </p>
        </div>
        <div className="auth-visual__content" style={{ fontSize: '0.82rem', color: 'rgba(247,245,239,0.68)' }}>
          EstateHub · Maharashtra Real Estate Platform
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-card">
          <h1>Sign in</h1>
          <p className="auth-card__subtitle">
            Enter your account credentials to continue to EstateHub.
          </p>

          {error && (
            <div className="alert alert--error" role="alert">
              <AlertCircle size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="login-email">
                Email address <span className="req">*</span>
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck="false"
                required
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="login-password">
                Password <span className="req">*</span>
              </label>
              <div className="password-wrap">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  className="input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="password-toggle"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn--primary btn--full btn--lg" disabled={submitting}>
              <LogIn size={18} aria-hidden="true" />
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="auth-card__footer">
            New to EstateHub? <Link to="/register">Create a free account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
