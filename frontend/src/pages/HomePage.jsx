import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bath,
  BedDouble,
  Building,
  Building2,
  Home,
  Landmark,
  MapPin,
  Maximize2,
  Search,
  Trees,
} from 'lucide-react';
import api, { resolveImageUrl } from '../services/api';
import {
  MAHARASHTRA_LOCATIONS,
  PROPERTY_TYPES,
  capitalize,
  formatNumber,
  formatPrice,
} from '../services/formatters';
import PropertyCard from '../components/PropertyCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const CATEGORIES = [
  {
    type: 'villa',
    title: 'Villas & Bungalows',
    subtitle: 'Private gardens & courtyards',
    icon: Home,
  },
  {
    type: 'apartment',
    title: 'Apartments',
    subtitle: 'Light-filled urban residences',
    icon: Building2,
  },
  {
    type: 'house',
    title: 'Independent Houses',
    subtitle: 'Spacious family homes',
    icon: Landmark,
  },
  {
    type: 'commercial',
    title: 'Commercial Spaces',
    subtitle: 'Studios & modern offices',
    icon: Building,
  },
];

const WHY_CHOOSE = [
  {
    num: '01',
    title: 'Every Listing Reviewed',
    description:
      'Before any property appears on EstateHub, our moderation team reviews its details, location, and photography.',
  },
  {
    num: '02',
    title: 'Rooted in Maharashtra',
    description:
      'Curated around real neighbourhoods in Pune, Mumbai, Nashik, Ahilyanagar, Chhatrapati Sambhajinagar, and Nagpur.',
  },
  {
    num: '03',
    title: 'Direct Owner Access',
    description:
      'Write directly to verified property owners and agents, request site visits, and follow every reply in one calm inbox.',
  },
  {
    num: '04',
    title: 'Clear Management Tools',
    description:
      'Dedicated workspaces help customers compare favourites, owners manage portfolios, and admins uphold listing quality.',
  },
];

const HOW_IT_WORKS = [
  {
    num: 'I',
    title: 'Explore Thoughtfully',
    description:
      'Browse curated residences to buy or rent by city, property type, budget in INR, bedrooms, and carpet area.',
  },
  {
    num: 'II',
    title: 'Shortlist & Inquire',
    description:
      'Save favourites to your personal dashboard and send inquiries straight to the owner or listing agent.',
  },
  {
    num: 'III',
    title: 'Visit & Move Forward',
    description:
      'Receive timely status updates and viewing notes so your transition into a new space feels effortless.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Meera & Siddharth Joshi',
    role: 'Home Buyers · Pune',
    quote:
      'EstateHub felt completely different from noisy listing portals. Every bungalow we shortlisted in Koregaon Park and Baner was genuine and thoughtfully presented.',
  },
  {
    name: 'Rajeshwari Patil',
    role: 'Property Owner · Nashik',
    quote:
      'Listing our Gangapur Road villa took minutes. Tracking approvals and replying to prospective buyers from the Forest Green dashboard keeps everything orderly.',
  },
  {
    name: 'Pratiksha Deshpande',
    role: 'Tenant · Mumbai',
    quote:
      'Filtering by monthly rent in rupees and minimum square feet helped me find a peaceful apartment near Bandra without endless phone calls.',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [listingType, setListingType] = useState('buy');
  const [locationQuery, setLocationQuery] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const [featured, setFeatured] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadHomeData = async () => {
      try {
        setLoading(true);
        const [featuredRes, recentRes] = await Promise.all([
          api.get('/properties', { params: { featured: 'true', limit: 3 } }),
          api.get('/properties', { params: { sort: 'latest', limit: 6 } }),
        ]);
        if (!active) return;
        setFeatured(featuredRes.data.properties || []);
        setRecent(recentRes.data.properties || []);
      } catch {
        if (!active) return;
        setFeatured([]);
        setRecent([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (listingType) params.set('listingType', listingType);
    if (locationQuery.trim()) params.set('location', locationQuery.trim());
    if (propertyType) params.set('propertyType', propertyType);
    if (maxPrice) params.set('maxPrice', maxPrice);
    navigate(`/properties?${params.toString()}`);
  };

  const leadFeatured = featured[0] || null;
  const sideFeatured = featured.slice(1, 3);

  return (
    <>
      {/* Editorial Hero */}
      <section className="editorial-hero">
        <div className="container">
          <div className="editorial-hero__grid">
            <div>
              <span className="eyebrow">Maharashtra Real Estate</span>
              <h1 className="editorial-hero__title">
                Find a Place That <em>Feels Like Home.</em>
              </h1>
              <p className="editorial-hero__lead">
                Explore thoughtfully selected homes and properties across Maharashtra.
              </p>

              <div className="hero-footnote">
                <div>
                  <strong>Verified Listings</strong>
                  <div>Reviewed by EstateHub admins</div>
                </div>
                <div>
                  <strong>6 Core Cities</strong>
                  <div>Pune, Mumbai, Nashik &amp; more</div>
                </div>
              </div>
            </div>

            <div className="editorial-hero__media">
              <div className="editorial-hero__image-frame">
                <img
                  src="/images/hero-maharashtra.jpg"
                  alt="Contemporary lime-plaster and teakwood bungalow in Maharashtra"
                />
              </div>
              <div className="editorial-hero__caption">
                <span>Featured Architecture · Koregaon Park, Pune</span>
                <span>Edition 2026</span>
              </div>
            </div>
          </div>

          {/* Search Strip */}
          <div className="editorial-hero__search-wrap">
            <div className="hero-tabs" role="tablist" aria-label="Listing type">
              <button
                type="button"
                role="tab"
                aria-selected={listingType === 'buy'}
                className={`hero-tab ${listingType === 'buy' ? 'hero-tab--active' : ''}`}
                onClick={() => {
                  setListingType('buy');
                  setMaxPrice('');
                }}
              >
                Buy
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={listingType === 'rent'}
                className={`hero-tab ${listingType === 'rent' ? 'hero-tab--active' : ''}`}
                onClick={() => {
                  setListingType('rent');
                  setMaxPrice('');
                }}
              >
                Rent
              </button>
            </div>

            <search>
              <form className="hero-search-grid" onSubmit={handleSearch}>
                <div className="hero-field">
                  <label htmlFor="hero-location">Location</label>
                  <input
                    id="hero-location"
                    type="search"
                    list="maharashtra-cities"
                    placeholder="Pune, Mumbai, Nashik, Nagpur..."
                    value={locationQuery}
                    onChange={(e) => setLocationQuery(e.target.value)}
                  />
                  <datalist id="maharashtra-cities">
                    {MAHARASHTRA_LOCATIONS.map((loc) => (
                      <option key={loc.name} value={loc.name} />
                    ))}
                  </datalist>
                </div>

                <div className="hero-field">
                  <label htmlFor="hero-type">Property Type</label>
                  <select
                    id="hero-type"
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                  >
                    <option value="">All Categories</option>
                    {PROPERTY_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="hero-field">
                  <label htmlFor="hero-budget">Maximum Budget (INR)</label>
                  <select
                    id="hero-budget"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                  >
                    <option value="">Any Budget</option>
                    {listingType === 'rent' ? (
                      <>
                        <option value="25000">Up to ₹25,000/month</option>
                        <option value="50000">Up to ₹50,000/month</option>
                        <option value="75000">Up to ₹75,000/month</option>
                        <option value="150000">Up to ₹1,50,000/month</option>
                      </>
                    ) : (
                      <>
                        <option value="5000000">Up to ₹50,00,000</option>
                        <option value="10000000">Up to ₹1,00,00,000</option>
                        <option value="20000000">Up to ₹2,00,00,000</option>
                        <option value="50000000">Up to ₹5,00,00,000</option>
                      </>
                    )}
                  </select>
                </div>

                <button type="submit" className="btn btn--primary btn--lg" style={{ minHeight: '44px' }}>
                  <Search size={16} aria-hidden="true" />
                  Search Properties
                </button>
              </form>
            </search>
          </div>
        </div>
      </section>

      {/* Featured Properties — Magazine Layout */}
      <section className="section section--white">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Curated Showcase</span>
              <h2 className="editorial-heading">Featured <em>Residences</em></h2>
              <p className="section-lead">
                Architecturally notable homes and villas handpicked from our approved collection.
              </p>
            </div>
            <Link to="/properties" className="editorial-link">
              View All Properties
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner label="Curating featured properties..." />
          ) : !leadFeatured ? (
            <EmptyState
              icon={Trees}
              title="No featured properties yet"
              description="Browse all approved properties across Maharashtra or check back shortly."
              action={
                <Link to="/properties" className="btn btn--primary">
                  Browse Properties
                </Link>
              }
            />
          ) : (
            <div className="featured-magazine">
              {/* Large Lead Feature */}
              <article className="featured-lead">
                <Link
                  to={`/properties/${leadFeatured._id}`}
                  className="featured-lead__media"
                  aria-label={`View ${leadFeatured.title}`}
                >
                  <img
                    src={resolveImageUrl(leadFeatured.images?.[0])}
                    alt={leadFeatured.title}
                  />
                </Link>
                <div className="featured-lead__body">
                  <div className="featured-lead__meta">
                    <span className="featured-lead__location">
                      <MapPin size={13} aria-hidden="true" />
                      {leadFeatured.location}
                    </span>
                    <span
                      className={`badge ${leadFeatured.listingType === 'rent' ? 'badge--rent' : 'badge--buy'}`}
                    >
                      {leadFeatured.listingType === 'rent' ? 'Rent' : 'Buy'}
                    </span>
                  </div>

                  <Link to={`/properties/${leadFeatured._id}`} className="featured-lead__title">
                    {leadFeatured.title}
                  </Link>
                  <p className="featured-lead__desc">{leadFeatured.description}</p>

                  <div className="featured-lead__footer">
                    <div className="featured-lead__price">
                      {formatPrice(leadFeatured.price, leadFeatured.listingType)}
                    </div>
                    <div className="property-card__specs" style={{ marginTop: 0, paddingTop: 0, borderTop: 0 }}>
                      <span className="property-card__spec">
                        <BedDouble size={14} aria-hidden="true" />
                        {leadFeatured.bedrooms} Beds
                      </span>
                      <span className="property-card__spec">
                        <Bath size={14} aria-hidden="true" />
                        {leadFeatured.bathrooms} Baths
                      </span>
                      <span className="property-card__spec">
                        <Maximize2 size={13} aria-hidden="true" />
                        {formatNumber(leadFeatured.area)} sq ft
                      </span>
                    </div>
                  </div>
                </div>
              </article>

              {/* Supporting Stacked Features */}
              <div className="featured-stack">
                {sideFeatured.map((prop) => (
                  <article key={prop._id} className="featured-mini">
                    <Link
                      to={`/properties/${prop._id}`}
                      className="featured-mini__media"
                      aria-label={`View ${prop.title}`}
                    >
                      <img src={resolveImageUrl(prop.images?.[0])} alt={prop.title} />
                    </Link>
                    <div className="featured-mini__body">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                        <span className="property-card__location" style={{ fontSize: '0.73rem', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                          <MapPin size={11} aria-hidden="true" />
                          {prop.location}
                        </span>
                        <span
                          className={`badge ${prop.listingType === 'rent' ? 'badge--rent' : 'badge--buy'}`}
                        >
                          {prop.listingType === 'rent' ? 'Rent' : 'Buy'}
                        </span>
                      </div>

                      <Link to={`/properties/${prop._id}`} className="featured-mini__title">
                        {prop.title}
                      </Link>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        {capitalize(prop.propertyType)} · {prop.bedrooms} Bed · {formatNumber(prop.area)} sq ft
                      </div>

                      <div className="featured-mini__price">
                        {formatPrice(prop.price, prop.listingType)}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Recently Added Properties */}
      <section className="section section--cream">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Newly Listed</span>
              <h2 className="editorial-heading">Recently Added Properties</h2>
              <p className="section-lead">
                Freshly verified homes, flats, and studios published across Maharashtra.
              </p>
            </div>
            <Link to="/properties?sort=latest" className="editorial-link">
              Explore Latest
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading recent listings..." />
          ) : recent.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No approved properties yet"
              description="Once owners submit listings and admins approve them, they will appear here."
            />
          ) : (
            <div className="property-grid">
              {recent.map((property) => (
                <PropertyCard key={property._id} property={property} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Explore by Category */}
      <section className="section section--sage">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Browse by Style</span>
              <h2 className="editorial-heading">Explore Properties by Category</h2>
            </div>
          </div>

          <div className="category-grid">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.type}
                  to={`/properties?propertyType=${cat.type}`}
                  className="category-card"
                >
                  <Icon size={28} strokeWidth={1.5} className="category-card__icon" aria-hidden="true" />
                  <div>
                    <h3>{cat.title}</h3>
                    <p>{cat.subtitle}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Popular Locations in Maharashtra */}
      <section className="section section--white">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Regional Focus</span>
              <h2 className="editorial-heading">Popular Locations in <em>Maharashtra</em></h2>
              <p className="section-lead">
                Discover distinct neighbourhoods across the state — from coastal Mumbai to the quiet
                courtyards of Pune and Nashik.
              </p>
            </div>
          </div>

          <div className="locations-grid">
            {MAHARASHTRA_LOCATIONS.map((city) => (
              <Link
                key={city.name}
                to={`/properties?location=${encodeURIComponent(city.name)}`}
                className="location-tile"
              >
                <img src={city.image} alt={`${city.name} real estate`} loading="lazy" />
                <div className="location-tile__scrim" aria-hidden="true" />
                <div className="location-tile__content">
                  <div className="location-tile__name">{city.name}</div>
                  <div className="location-tile__tagline">{city.tagline}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose EstateHub */}
      <section className="section section--cream">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Our Standard</span>
              <h2 className="editorial-heading">Why Choose EstateHub?</h2>
            </div>
          </div>

          <div className="values-grid">
            {WHY_CHOOSE.map((item) => (
              <div key={item.num} className="value-item">
                <span className="value-item__num">{item.num}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section section--sage">
        <div className="container">
          <div className="section-header section-header--center">
            <span className="eyebrow">How It Works</span>
            <h2 className="editorial-heading">A Calmer Way to Find or List Property</h2>
            <p className="section-lead">
              Thoughtfully structured from first search to final conversation.
            </p>
          </div>

          <div className="steps-grid">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.num} className="step-card">
                <span className="step-card__num">{item.num}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section section--white">
        <div className="container">
          <div className="section-header section-header--center">
            <span className="eyebrow">Voices</span>
            <h2 className="editorial-heading">Stories From Across Maharashtra</h2>
          </div>

          <div className="testimonial-grid">
            {TESTIMONIALS.map((item) => (
              <article key={item.name} className="testimonial-card">
                <span className="testimonial-card__mark" aria-hidden="true">
                  &ldquo;
                </span>
                <p className="testimonial-card__quote">{item.quote}</p>
                <div className="testimonial-card__author">
                  <div className="testimonial-card__name">{item.name}</div>
                  <div className="testimonial-card__role">{item.role}</div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action for Property Owners */}
      <section className="section section--cream">
        <div className="container">
          <div className="owner-cta">
            <div className="owner-cta__content">
              <span className="eyebrow eyebrow--light">For Property Owners &amp; Agents</span>
              <h2 className="owner-cta__title">
                Present Your Property With the Care It Deserves.
              </h2>
              <p className="owner-cta__text">
                Upload photographs, manage listing approvals, and respond directly to qualified
                inquiries across Maharashtra from one refined owner workspace.
              </p>
              <div className="owner-cta__actions">
                <Link to="/register" className="btn btn--terracotta btn--lg">
                  List Your Property
                </Link>
                <Link to="/properties" className="btn btn--outline-light btn--lg">
                  Explore Marketplace
                </Link>
              </div>
            </div>
            <div className="owner-cta__media">
              <img
                src="/images/prop-mh-living.jpg"
                alt="Sunlit living room interior with teakwood furniture and hill view"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
