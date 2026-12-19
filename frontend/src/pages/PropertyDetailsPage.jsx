import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Bath,
  BedDouble,
  Building2,
  CheckCircle2,
  ChevronRight,
  Heart,
  Mail,
  MapPin,
  Maximize2,
  Phone,
  Send,
} from 'lucide-react';
import api, { getApiError, resolveImageUrl } from '../services/api';
import { capitalize, formatDate, formatNumber, formatPrice } from '../services/formatters';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import PropertyCard from '../components/PropertyCard';
import StatusBadge from '../components/StatusBadge';

export default function PropertyDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, favouriteIds, toggleFavourite } = useAuth();
  const toast = useToast();

  const [property, setProperty] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [inquirySent, setInquirySent] = useState(false);
  const [favLoading, setFavLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const loadProperty = async () => {
      try {
        setLoading(true);
        setErrorMsg('');
        setActiveImgIndex(0);
        setInquirySent(false);
        const { data } = await api.get(`/properties/${id}`);
        if (!active) return;
        setProperty(data.property);
        setSimilar(data.similar || []);
      } catch (error) {
        if (!active) return;
        setErrorMsg(getApiError(error, 'Property not found.'));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProperty();
    window.scrollTo({ top: 0 });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="container" style={{ paddingBlock: '5rem' }}>
        <LoadingSpinner label="Loading property details..." />
      </div>
    );
  }

  if (errorMsg || !property) {
    return (
      <div className="container" style={{ paddingBlock: '5rem', textAlign: 'center' }}>
        <div className="alert alert--error" style={{ maxWidth: 540, margin: '0 auto 1.5rem' }}>
          <AlertCircle size={18} aria-hidden="true" />
          <span>{errorMsg || 'This property could not be found.'}</span>
        </div>
        <Link to="/properties" className="btn btn--primary">
          Back to Properties
        </Link>
      </div>
    );
  }

  const images =
    property.images && property.images.length > 0
      ? property.images.map(resolveImageUrl)
      : ['/images/hero-maharashtra.jpg'];
  const isFav = favouriteIds.includes(property._id);
  const isOwnListing = user && property.owner && user._id === property.owner._id;

  const ownerInitials = property.owner?.name
    ? property.owner.name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'EH';

  const handleToggleFavourite = async () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to save properties.');
      navigate('/login');
      return;
    }

    try {
      setFavLoading(true);
      const added = await toggleFavourite(property._id);
      toast.success(added ? 'Added to favourites.' : 'Removed from favourites.');
    } catch (error) {
      toast.error(getApiError(error));
    } finally {
      setFavLoading(false);
    }
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.info('Please sign in to send an inquiry to the owner.');
      navigate('/login');
      return;
    }

    if (message.trim().length < 10) {
      toast.error('Please write at least 10 characters in your inquiry message.');
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/inquiries', {
        propertyId: property._id,
        message: message.trim(),
      });
      setMessage('');
      setInquirySent(true);
      toast.success('Inquiry sent successfully! Check your dashboard for updates.');
    } catch (error) {
      toast.error(getApiError(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <nav className="details-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <Link to="/properties">Properties</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span aria-current="page" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
          {property.title}
        </span>
      </nav>

      {/* Gallery */}
      <div className="gallery-main">
        <img src={images[activeImgIndex] || images[0]} alt={`${property.title} — photo ${activeImgIndex + 1}`} />
      </div>

      {images.length > 1 && (
        <div className="gallery-thumbs" role="group" aria-label="Property gallery thumbnails">
          {images.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              className={`gallery-thumb ${idx === activeImgIndex ? 'gallery-thumb--active' : ''}`}
              aria-label={`View image ${idx + 1}`}
              aria-pressed={idx === activeImgIndex}
              onClick={() => setActiveImgIndex(idx)}
            >
              <img src={src} alt="" />
            </button>
          ))}
        </div>
      )}

      {/* Main Details + Sidebar */}
      <div className="details-layout">
        <div>
          <div className="details-card">
            <div className="details-header">
              <div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                  <StatusBadge status={property.listingType}>
                    {property.listingType === 'rent' ? 'For Rent' : 'For Sale'}
                  </StatusBadge>
                  <span className="badge badge--neutral">{capitalize(property.propertyType)}</span>
                  {property.status !== 'approved' && <StatusBadge status={property.status} />}
                </div>
                <h1 className="details-title">{property.title}</h1>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    marginTop: '0.45rem',
                    color: 'var(--text-secondary)',
                    fontSize: '0.95rem',
                  }}
                >
                  <MapPin size={16} aria-hidden="true" style={{ color: 'var(--accent-terracotta)' }} />
                  <span>
                    {property.address} · {property.location}
                  </span>
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div className="details-price">
                  {formatPrice(property.price, property.listingType)}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                  Listed {formatDate(property.createdAt)}
                </div>
              </div>
            </div>

            <div className="details-specs">
              <div className="details-spec-item">
                <span className="details-spec-label">Bedrooms</span>
                <span className="details-spec-value">
                  <BedDouble size={17} aria-hidden="true" style={{ color: 'var(--bg-forest)' }} />
                  {property.bedrooms}
                </span>
              </div>
              <div className="details-spec-item">
                <span className="details-spec-label">Bathrooms</span>
                <span className="details-spec-value">
                  <Bath size={17} aria-hidden="true" style={{ color: 'var(--bg-forest)' }} />
                  {property.bathrooms}
                </span>
              </div>
              <div className="details-spec-item">
                <span className="details-spec-label">Area</span>
                <span className="details-spec-value">
                  <Maximize2 size={16} aria-hidden="true" style={{ color: 'var(--bg-forest)' }} />
                  {formatNumber(property.area)} sq ft
                </span>
              </div>
              <div className="details-spec-item">
                <span className="details-spec-label">Property Type</span>
                <span className="details-spec-value">
                  <Building2 size={16} aria-hidden="true" style={{ color: 'var(--bg-forest)' }} />
                  {capitalize(property.propertyType)}
                </span>
              </div>
            </div>

            <div style={{ marginTop: '1.5rem' }}>
              <button
                type="button"
                className={`btn ${isFav ? 'btn--danger' : 'btn--outline'}`}
                onClick={handleToggleFavourite}
                disabled={favLoading}
                aria-pressed={isFav}
              >
                <Heart size={17} fill={isFav ? 'currentColor' : 'none'} aria-hidden="true" />
                {isFav ? 'Saved in Favourites' : 'Save to Favourites'}
              </button>
            </div>
          </div>

          <div className="details-card">
            <h2 style={{ fontSize: '1.2rem', marginBottom: '0.75rem' }}>About This Property</h2>
            <p style={{ color: 'var(--text-secondary)', whiteSpace: 'pre-line', lineHeight: 1.78 }}>
              {property.description}
            </p>
          </div>

          {property.amenities?.length > 0 && (
            <div className="details-card">
              <h2 style={{ fontSize: '1.2rem' }}>Amenities &amp; Features</h2>
              <div className="amenities-grid">
                {property.amenities.map((amenity) => (
                  <div key={amenity} className="amenity-chip">
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Contact Owner Sidebar */}
        <aside className="details-sidebar">
          <div className="details-card">
            <h2 style={{ fontSize: '1.12rem', marginBottom: '1rem' }}>Property Owner / Agent</h2>

            <div className="owner-box">
              <div className="owner-avatar" aria-hidden="true">
                {ownerInitials}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--text-primary)' }}>
                  {property.owner?.name || 'Verified Owner'}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--bg-forest)', fontWeight: 600 }}>
                  Listed Owner / Agent
                </div>
              </div>
            </div>

            <div className="owner-contact-meta">
              {property.owner?.email && (
                <div>
                  <Mail size={15} aria-hidden="true" />
                  <span>{property.owner.email}</span>
                </div>
              )}
              {property.owner?.phone && (
                <div>
                  <Phone size={15} aria-hidden="true" />
                  <span>{property.owner.phone}</span>
                </div>
              )}
            </div>

            {isOwnListing ? (
              <div className="alert alert--info" style={{ marginBottom: 0 }}>
                <span>This is your own listing. Manage edits and inquiries from your Owner Dashboard.</span>
              </div>
            ) : property.status !== 'approved' ? (
              <div className="alert alert--info" style={{ marginBottom: 0 }}>
                <span>Inquiries are enabled once this listing is approved by an administrator.</span>
              </div>
            ) : inquirySent ? (
              <div className="alert alert--success" style={{ marginBottom: 0 }}>
                <CheckCircle2 size={18} aria-hidden="true" />
                <div>
                  <strong>Inquiry sent!</strong> The owner has received your message. Track status
                  updates in your dashboard.
                </div>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit}>
                <div className="form-field">
                  <label htmlFor="inquiry-message">
                    Send an Inquiry <span className="req">*</span>
                  </label>
                  <textarea
                    id="inquiry-message"
                    className="textarea"
                    required
                    minLength={10}
                    placeholder={`Hi ${property.owner?.name?.split(' ')[0] || 'there'}, I am interested in "${property.title}". Could we arrange a viewing?`}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                  <span className="field-hint">Minimum 10 characters.</span>
                </div>

                <button type="submit" className="btn btn--primary btn--full" disabled={submitting}>
                  <Send size={16} aria-hidden="true" />
                  {submitting ? 'Sending...' : 'Contact Owner'}
                </button>

                {!isAuthenticated && (
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.65rem', textAlign: 'center' }}>
                    You will be asked to <Link to="/login" style={{ color: 'var(--bg-forest)', fontWeight: 600 }}>sign in</Link> before sending.
                  </p>
                )}
              </form>
            )}
          </div>
        </aside>
      </div>

      {/* Similar Properties */}
      {similar.length > 0 && (
        <section style={{ paddingBottom: '5rem' }}>
          <span className="eyebrow">Continue Exploring</span>
          <h2 className="editorial-heading" style={{ marginBottom: '2rem' }}>
            Similar Properties
          </h2>
          <div className="property-grid">
            {similar.map((item) => (
              <PropertyCard key={item._id} property={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
