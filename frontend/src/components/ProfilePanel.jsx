import { useState } from 'react';
import { Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiError } from '../services/api';
import { capitalize, formatDate } from '../services/formatters';

export default function ProfilePanel() {
  const { user, updateProfile } = useAuth();
  const toast = useToast();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error('Name must be at least 2 characters.');
      return;
    }

    try {
      setSaving(true);
      await updateProfile({ name: name.trim(), phone: phone.trim() });
      toast.success('Profile updated successfully.');
    } catch (error) {
      toast.error(getApiError(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="panel" style={{ maxWidth: 680 }}>
      <div className="panel__header">
        <h2>Profile Management</h2>
        <span className="badge badge--role">{capitalize(user?.role)}</span>
      </div>
      <div className="panel__body">
        <form onSubmit={handleSubmit}>
          <div className="form-grid-2">
            <div className="form-field">
              <label htmlFor="profile-name">Full Name</label>
              <input
                id="profile-name"
                type="text"
                className="input"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="profile-phone">Phone Number</label>
              <input
                id="profile-phone"
                type="tel"
                className="input"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-field">
              <label htmlFor="profile-email">Email Address</label>
              <input
                id="profile-email"
                type="email"
                className="input"
                value={user?.email || ''}
                disabled
                style={{ background: 'var(--bg-secondary)', color: 'var(--text-muted)' }}
              />
              <span className="field-hint">Email cannot be changed after registration.</span>
            </div>

            <div className="form-field">
              <label htmlFor="profile-joined">Member Since</label>
              <input
                id="profile-joined"
                type="text"
                className="input"
                value={formatDate(user?.createdAt)}
                disabled
                style={{ background: 'var(--bg-secondary)', color: 'var(--text-muted)' }}
              />
            </div>
          </div>

          <button type="submit" className="btn btn--primary" disabled={saving}>
            <Save size={16} aria-hidden="true" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
