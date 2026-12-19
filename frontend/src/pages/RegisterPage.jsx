import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, UserPlus } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiError } from '../services/api';
import { getDashboardPathByRole } from '../services/formatters';

export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'customer',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setError('Please provide a valid email address.');
      return;
    }
    if (!/^[+\d\s()-]{7,20}$/.test(form.phone.trim())) {
      setError('Please provide a valid phone number.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Password and confirm password do not match.');
      return;
    }

    try {
      setSubmitting(true);
      const user = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
        role: form.role, // Only 'customer' or 'owner' is ever selectable
      });
      toast.success('Account created! Welcome to EstateHub.');
      navigate(getDashboardPathByRole(user.role), { replace: true });
    } catch (err) {
      setError(getApiError(err, 'Unable to create account.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <img
          src="/images/prop-mh-living.jpg"
          alt="Contemporary Maharashtra living room"
          className="auth-visual__img"
        />
        <div className="auth-visual__overlay" aria-hidden="true" />
        <div className="auth-visual__content">
          <BrandLogo light />
          <h2>Find a place that feels like home across Maharashtra.</h2>
          <p>
            Join as a Customer to explore and inquire, or as an Owner / Agent to present and
            manage your properties.
          </p>
        </div>
        <div className="auth-visual__content" style={{ fontSize: '0.82rem', color: 'rgba(247,245,239,0.68)' }}>
          EstateHub · Secure JWT Authentication
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-card">
          <h1>Create account</h1>
          <p className="auth-card__subtitle">
            Register in seconds. Choose how you plan to use EstateHub.
          </p>

          {error && (
            <div className="alert alert--error" role="alert">
              <AlertCircle size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <fieldset className="role-fieldset">
              <legend>I want to register as</legend>
              <div className="role-options">
                <label
                  className={`role-option ${form.role === 'customer' ? 'role-option--selected' : ''}`}
                >
                  <span className="role-option__title">
                    <input
                      type="radio"
                      name="role"
                      value="customer"
                      checked={form.role === 'customer'}
                      onChange={() => updateField('role', 'customer')}
                    />
                    Customer
                  </span>
                  <span className="role-option__desc">Browse, save &amp; inquire</span>
                </label>

                <label
                  className={`role-option ${form.role === 'owner' ? 'role-option--selected' : ''}`}
                >
                  <span className="role-option__title">
                    <input
                      type="radio"
                      name="role"
                      value="owner"
                      checked={form.role === 'owner'}
                      onChange={() => updateField('role', 'owner')}
                    />
                    Owner / Agent
                  </span>
                  <span className="role-option__desc">List &amp; manage properties</span>
                </label>
              </div>
            </fieldset>

            <div className="form-field">
              <label htmlFor="reg-name">
                Full name <span className="req">*</span>
              </label>
              <input
                id="reg-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                className="input"
                placeholder="Rohan Kulkarni"
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
              />
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="reg-email">
                  Email <span className="req">*</span>
                </label>
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck="false"
                  required
                  className="input"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="reg-phone">
                  Phone <span className="req">*</span>
                </label>
                <input
                  id="reg-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  className="input"
                  placeholder="+91 98231 44520"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="reg-password">
                  Password <span className="req">*</span>
                </label>
                <div className="password-wrap">
                  <input
                    id="reg-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={6}
                    className="input"
                    placeholder="Min. 6 characters"
                    value={form.password}
                    onChange={(e) => updateField('password', e.target.value)}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    aria-pressed={showPassword}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                  </button>
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="reg-confirm">
                  Confirm password <span className="req">*</span>
                </label>
                <input
                  id="reg-confirm"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  className="input"
                  placeholder="Re-enter password"
                  value={form.confirmPassword}
                  onChange={(e) => updateField('confirmPassword', e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="btn btn--primary btn--full btn--lg" disabled={submitting}>
              <UserPlus size={18} aria-hidden="true" />
              {submitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="auth-card__footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
