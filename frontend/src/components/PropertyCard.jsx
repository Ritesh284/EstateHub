import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, MapPin, BedDouble, Bath, Maximize2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiError, resolveImageUrl } from '../services/api';
import { capitalize, formatNumber, formatPrice } from '../services/formatters';

export default function PropertyCard({ property, layout = 'grid', onFavouriteChange }) {
  const { isAuthenticated, favouriteIds, toggleFavourite } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [toggling, setToggling] = useState(false);

  const isFav = favouriteIds.includes(property._id);
  const coverImage = resolveImageUrl(property.images?.[0]);

  const handleFavouriteClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.info('Please sign in to save favourite properties.');
      navigate('/login');
      return;
    }

    try {
      setToggling(true);
      const added = await toggleFavourite(property._id);
      toast.success(added ? 'Saved to your favourites.' : 'Removed from favourites.');
      onFavouriteChange?.(property._id, added);
    } catch (error) {
      toast.error(getApiError(error));
    } finally {
      setToggling(false);
    }
  };

  return (
    <article className={`property-card ${layout === 'list' ? 'property-card--list' : ''}`}>
      <div className="property-card__media">
        <Link to={`/properties/${property._id}`} aria-label={`View ${property.title}`}>
          <img
            src={coverImage}
            alt={property.title}
            className="property-card__img"
            loading="lazy"
          />
        </Link>

        <div className="property-card__label">
          <span className={`badge ${property.listingType === 'rent' ? 'badge--rent' : 'badge--buy'}`}>
            {property.listingType === 'rent' ? 'Rent' : 'Buy'}
          </span>
        </div>

        <button
          type="button"
          className={`property-card__fav ${isFav ? 'property-card__fav--active' : ''}`}
          onClick={handleFavouriteClick}
          disabled={toggling}
          aria-pressed={isFav}
          aria-label={isFav ? 'Remove from favourites' : 'Add to favourites'}
        >
          <Heart size={16} fill={isFav ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
      </div>

      <div className="property-card__body">
        <div className="property-card__kicker">
          <span className="property-card__location">
            <MapPin size={12} aria-hidden="true" />
            {property.location}
          </span>
          <span>{capitalize(property.propertyType)}</span>
        </div>

        <Link to={`/properties/${property._id}`} className="property-card__title">
          {property.title}
        </Link>

        <div className="property-card__price">
          {formatPrice(property.price, property.listingType)}
        </div>

        {layout === 'list' && property.description && (
          <p className="property-card__excerpt">{property.description}</p>
        )}

        <div className="property-card__specs">
          <span className="property-card__spec">
            <BedDouble size={14} aria-hidden="true" />
            {property.bedrooms} {property.bedrooms === 1 ? 'Bed' : 'Beds'}
          </span>
          <span className="property-card__spec">
            <Bath size={14} aria-hidden="true" />
            {property.bathrooms} {property.bathrooms === 1 ? 'Bath' : 'Baths'}
          </span>
          <span className="property-card__spec">
            <Maximize2 size={13} aria-hidden="true" />
            {formatNumber(property.area)} sq ft
          </span>
        </div>
      </div>
    </article>
  );
}
