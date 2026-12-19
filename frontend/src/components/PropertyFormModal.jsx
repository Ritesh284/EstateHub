import { useEffect, useState } from 'react';
import { AlertCircle, UploadCloud, X } from 'lucide-react';
import api, { getApiError, resolveImageUrl } from '../services/api';
import { COMMON_AMENITIES, PROPERTY_TYPES } from '../services/formatters';
import { useToast } from '../context/ToastContext';

const INITIAL_FORM = {
  title: '',
  description: '',
  propertyType: 'apartment',
  listingType: 'buy',
  price: '',
  location: '',
  address: '',
  bedrooms: '2',
  bathrooms: '2',
  area: '',
  amenities: [],
};

export default function PropertyFormModal({ open, property, onClose, onSaved }) {
  const isEditing = Boolean(property?._id);
  const toast = useToast();

  const [form, setForm] = useState(() =>
    property
      ? {
          title: property.title || '',
          description: property.description || '',
          propertyType: property.propertyType || 'apartment',
          listingType: property.listingType || 'buy',
          price: property.price ?? '',
          location: property.location || '',
          address: property.address || '',
          bedrooms: property.bedrooms ?? 0,
          bathrooms: property.bathrooms ?? 0,
          area: property.area ?? '',
          amenities: Array.isArray(property.amenities) ? property.amenities : [],
        }
      : INITIAL_FORM
  );
  const [existingImages, setExistingImages] = useState(() =>
    Array.isArray(property?.images) ? property.images : []
  );
  const [newFiles, setNewFiles] = useState([]);
  const [newPreviews, setNewPreviews] = useState([]);
  const [customAmenity, setCustomAmenity] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Clean up object URLs on unmount or preview change
  useEffect(() => {
    return () => {
      newPreviews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [newPreviews]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const toggleAmenity = (amenity) => {
    setForm((prev) => {
      const exists = prev.amenities.includes(amenity);
      return {
        ...prev,
        amenities: exists
          ? prev.amenities.filter((item) => item !== amenity)
          : [...prev.amenities, amenity],
      };
    });
  };

  const addCustomAmenity = () => {
    const trimmed = customAmenity.trim();
    if (!trimmed) return;
    if (!form.amenities.includes(trimmed)) {
      setForm((prev) => ({ ...prev, amenities: [...prev.amenities, trimmed] }));
    }
    setCustomAmenity('');
  };

  const handleFileChange = (e) => {
    const picked = Array.from(e.target.files || []);
    if (!picked.length) return;

    const validFiles = [];
    for (const file of picked) {
      if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
        toast.error(`Skipped "${file.name}": only JPG, PNG, or WEBP images allowed.`);
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`Skipped "${file.name}": file exceeds 5 MB limit.`);
        continue;
      }
      validFiles.push(file);
    }

    const totalAllowed = Math.max(0, 8 - newFiles.length);
    const slice = validFiles.slice(0, totalAllowed);
    if (slice.length < validFiles.length) {
      toast.info('You can upload up to 8 images per submission.');
    }

    setNewFiles((prev) => [...prev, ...slice]);
    setNewPreviews((prev) => [...prev, ...slice.map((f) => URL.createObjectURL(f))]);
    e.target.value = '';
  };

  const removeNewFile = (idx) => {
    URL.revokeObjectURL(newPreviews[idx]);
    setNewFiles((prev) => prev.filter((_, i) => i !== idx));
    setNewPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const removeExistingImage = (img) => {
    setExistingImages((prev) => prev.filter((item) => item !== img));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.title.trim().length < 5) {
      setError('Title must be at least 5 characters.');
      return;
    }
    if (form.description.trim().length < 20) {
      setError('Description must be at least 20 characters.');
      return;
    }
    if (Number(form.price) <= 0 || Number(form.area) <= 0) {
      setError('Price and area must be greater than zero.');
      return;
    }

    try {
      setSubmitting(true);
      const fd = new FormData();
      fd.append('title', form.title.trim());
      fd.append('description', form.description.trim());
      fd.append('propertyType', form.propertyType);
      fd.append('listingType', form.listingType);
      fd.append('price', String(form.price));
      fd.append('location', form.location.trim());
      fd.append('address', form.address.trim());
      fd.append('bedrooms', String(form.bedrooms));
      fd.append('bathrooms', String(form.bathrooms));
      fd.append('area', String(form.area));
      fd.append('amenities', JSON.stringify(form.amenities));

      if (isEditing) {
        fd.append('existingImages', JSON.stringify(existingImages));
      }
      newFiles.forEach((file) => fd.append('images', file));

      const config = { headers: { 'Content-Type': 'multipart/form-data' } };
      if (isEditing) {
        await api.put(`/properties/${property._id}`, fd, config);
        toast.success('Property updated successfully.');
      } else {
        await api.post('/properties', fd, config);
        toast.success('Property submitted! It is now pending admin approval.');
      }

      onSaved?.();
      onClose();
    } catch (err) {
      setError(getApiError(err, 'Failed to save property.'));
    } finally {
      setSubmitting(false);
    }
  };

  const extraAmenities = form.amenities.filter((a) => !COMMON_AMENITIES.includes(a));

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="property-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="modal-card modal-card--wide">
        <div className="modal-card__head">
          <div>
            <h2 id="property-modal-title">
              {isEditing ? 'Edit Property Listing' : 'Add New Property'}
            </h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              {isEditing
                ? 'Update listing details or manage photos.'
                : 'New listings start with Pending status until verified by an administrator.'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close modal"
            onClick={onClose}
            disabled={submitting}
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>

        {error && (
          <div className="alert alert--error" role="alert">
            <AlertCircle size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="prop-title">
              Property Title <span className="req">*</span>
            </label>
            <input
              id="prop-title"
              type="text"
              className="input"
              required
              minLength={5}
              placeholder="e.g., Sahyadri Courtyard Bungalow"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            />
          </div>

          <div className="form-grid-3">
            <div className="form-field">
              <label htmlFor="prop-listing-type">Listing Type</label>
              <select
                id="prop-listing-type"
                className="select"
                value={form.listingType}
                onChange={(e) => setForm((p) => ({ ...p, listingType: e.target.value }))}
              >
                <option value="buy">Buy (For Sale)</option>
                <option value="rent">Rent (Monthly)</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="prop-type">Property Type</label>
              <select
                id="prop-type"
                className="select"
                value={form.propertyType}
                onChange={(e) => setForm((p) => ({ ...p, propertyType: e.target.value }))}
              >
                {PROPERTY_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="prop-price">
                {form.listingType === 'rent' ? 'Price (INR / month)' : 'Price (INR)'}{' '}
                <span className="req">*</span>
              </label>
              <input
                id="prop-price"
                type="number"
                min="1"
                className="input"
                required
                placeholder={form.listingType === 'rent' ? '18000' : '4500000'}
                value={form.price}
                onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-field">
              <label htmlFor="prop-location">
                City / Location <span className="req">*</span>
              </label>
              <input
                id="prop-location"
                type="text"
                className="input"
                required
                placeholder="e.g., Pune, Mumbai, Nashik..."
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
              />
            </div>

            <div className="form-field">
              <label htmlFor="prop-address">
                Full Address <span className="req">*</span>
              </label>
              <input
                id="prop-address"
                type="text"
                className="input"
                required
                placeholder="Street address, neighborhood, ZIP"
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-grid-3">
            <div className="form-field">
              <label htmlFor="prop-beds">Bedrooms</label>
              <input
                id="prop-beds"
                type="number"
                min="0"
                className="input"
                required
                value={form.bedrooms}
                onChange={(e) => setForm((p) => ({ ...p, bedrooms: e.target.value }))}
              />
            </div>

            <div className="form-field">
              <label htmlFor="prop-baths">Bathrooms</label>
              <input
                id="prop-baths"
                type="number"
                min="0"
                step="0.5"
                className="input"
                required
                value={form.bathrooms}
                onChange={(e) => setForm((p) => ({ ...p, bathrooms: e.target.value }))}
              />
            </div>

            <div className="form-field">
              <label htmlFor="prop-area">
                Area (sq ft) <span className="req">*</span>
              </label>
              <input
                id="prop-area"
                type="number"
                min="1"
                className="input"
                required
                placeholder="2250"
                value={form.area}
                onChange={(e) => setForm((p) => ({ ...p, area: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="prop-description">
              Description <span className="req">*</span>
            </label>
            <textarea
              id="prop-description"
              className="textarea"
              required
              minLength={20}
              placeholder="Highlight layout, natural light, neighborhood perks, recent renovations..."
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            />
          </div>

          <div className="form-field">
            <label>Amenities</label>
            <div className="amenity-check-grid">
              {COMMON_AMENITIES.map((amenity) => (
                <label key={amenity} className="amenity-check">
                  <input
                    type="checkbox"
                    checked={form.amenities.includes(amenity)}
                    onChange={() => toggleAmenity(amenity)}
                  />
                  <span>{amenity}</span>
                </label>
              ))}
              {extraAmenities.map((amenity) => (
                <label key={amenity} className="amenity-check">
                  <input
                    type="checkbox"
                    checked
                    onChange={() => toggleAmenity(amenity)}
                  />
                  <span>{amenity}</span>
                </label>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.65rem' }}>
              <input
                type="text"
                className="input"
                placeholder="Add custom amenity (e.g., Wine Cellar)"
                value={customAmenity}
                onChange={(e) => setCustomAmenity(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomAmenity();
                  }
                }}
              />
              <button type="button" className="btn btn--outline" onClick={addCustomAmenity}>
                Add
              </button>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="prop-images">Property Images (JPG, PNG, WEBP · Max 5 MB each)</label>
            <label htmlFor="prop-images" className="upload-zone">
              <UploadCloud size={26} aria-hidden="true" style={{ color: 'var(--bg-forest)' }} />
              <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                Click to select multiple images
              </span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Up to 8 images per upload
              </span>
              <input
                id="prop-images"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="sr-only"
                onChange={handleFileChange}
              />
            </label>

            {(existingImages.length > 0 || newPreviews.length > 0) && (
              <div className="preview-grid">
                {existingImages.map((img) => (
                  <div key={img} className="preview-item">
                    <img src={resolveImageUrl(img)} alt="Existing property" />
                    <button
                      type="button"
                      className="preview-item__remove"
                      aria-label="Remove existing image"
                      onClick={() => removeExistingImage(img)}
                    >
                      <X size={13} aria-hidden="true" />
                    </button>
                  </div>
                ))}
                {newPreviews.map((url, idx) => (
                  <div key={url} className="preview-item">
                    <img src={url} alt={`Upload preview ${idx + 1}`} />
                    <button
                      type="button"
                      className="preview-item__remove"
                      aria-label={`Remove selected image ${idx + 1}`}
                      onClick={() => removeNewFile(idx)}
                    >
                      <X size={13} aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="modal-card__actions">
            <button type="button" className="btn btn--outline" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={submitting}>
              {submitting
                ? isEditing
                  ? 'Saving Changes...'
                  : 'Submitting...'
                : isEditing
                  ? 'Save Changes'
                  : 'Submit Property'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
