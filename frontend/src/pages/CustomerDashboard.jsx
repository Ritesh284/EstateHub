import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  ExternalLink,
  Heart,
  LayoutDashboard,
  MessageSquare,
  Search,
  User,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import PropertyCard from '../components/PropertyCard';
import ProfilePanel from '../components/ProfilePanel';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';
import api, { getApiError } from '../services/api';
import { formatDate, formatPrice } from '../services/formatters';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function CustomerDashboard() {
  const { user, refreshFavourites } = useAuth();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('overview');
  const [favourites, setFavourites] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [favRes, inqRes] = await Promise.all([
        api.get('/favourites'),
        api.get('/inquiries/my'),
      ]);
      setFavourites(favRes.data.favourites || []);
      setInquiries(inqRes.data.inquiries || []);
    } catch (error) {
      toast.error(getApiError(error, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      loadData();
    }, 0);
    return () => clearTimeout(id);
  }, [loadData]);

  const handleFavouriteChange = (propertyId, added) => {
    if (!added) {
      setFavourites((prev) => prev.filter((item) => item.property?._id !== propertyId));
      refreshFavourites();
    }
  };

  const pendingInquiries = inquiries.filter((i) => i.status === 'pending').length;
  const respondedInquiries = inquiries.filter((i) => i.status === 'responded').length;

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'favourites', label: 'Favourite Properties', icon: Heart, count: favourites.length },
    { id: 'inquiries', label: 'My Inquiries', icon: MessageSquare, count: inquiries.length },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const titles = {
    overview: 'Customer Overview',
    favourites: 'Favourite Properties',
    inquiries: 'My Inquiries',
    profile: 'My Profile',
  };

  return (
    <DashboardLayout
      title={titles[activeTab]}
      roleLabel="Customer"
      theme="forest"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      topbarAction={
        <Link to="/properties" className="btn btn--primary btn--sm">
          <Search size={15} aria-hidden="true" />
          Browse Properties
        </Link>
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading your dashboard..." />
      ) : activeTab === 'overview' ? (
        <>
          <div style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.65rem', fontWeight: 500 }}>
              Welcome back, {user?.name?.split(' ')[0]}
            </h2>
            <p style={{ color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              Keep track of your saved homes across Maharashtra and owner replies.
            </p>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div>
                <div className="stat-card__label">Saved Favourites</div>
                <div className="stat-card__value">{favourites.length}</div>
              </div>
              <div className="stat-card__icon stat-card__icon--rose">
                <Heart size={20} aria-hidden="true" />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-card__label">Total Inquiries</div>
                <div className="stat-card__value">{inquiries.length}</div>
              </div>
              <div className="stat-card__icon stat-card__icon--navy">
                <MessageSquare size={20} aria-hidden="true" />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-card__label">Pending Replies</div>
                <div className="stat-card__value">{pendingInquiries}</div>
              </div>
              <div className="stat-card__icon stat-card__icon--amber">
                <Building2 size={20} aria-hidden="true" />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-card__label">Responded</div>
                <div className="stat-card__value">{respondedInquiries}</div>
              </div>
              <div className="stat-card__icon stat-card__icon--emerald">
                <MessageSquare size={20} aria-hidden="true" />
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="panel__header">
              <h2>Recent Saved Properties</h2>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => setActiveTab('favourites')}
              >
                View All
              </button>
            </div>
            <div className="panel__body">
              {favourites.length === 0 ? (
                <EmptyState
                  icon={Heart}
                  title="No favourites saved yet"
                  description="Tap the heart icon on any property listing to save it here for quick comparison."
                  action={
                    <Link to="/properties" className="btn btn--primary">
                      Explore Listings
                    </Link>
                  }
                />
              ) : (
                <div className="property-grid">
                  {favourites.slice(0, 3).map((fav) => (
                    <PropertyCard
                      key={fav._id}
                      property={fav.property}
                      onFavouriteChange={handleFavouriteChange}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="panel">
            <div className="panel__header">
              <h2>Latest Inquiries</h2>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => setActiveTab('inquiries')}
              >
                View All
              </button>
            </div>
            <div className="panel__body">
              {inquiries.length === 0 ? (
                <EmptyState
                  icon={MessageSquare}
                  title="No inquiries sent yet"
                  description="Visit any approved listing and send a message directly to its owner or agent."
                />
              ) : (
                <div style={{ display: 'grid', gap: '0.9rem' }}>
                  {inquiries.slice(0, 3).map((inq) => (
                    <div key={inq._id} className="inquiry-card">
                      <div className="inquiry-card__top">
                        <div>
                          <Link
                            to={`/properties/${inq.property?._id}`}
                            style={{ fontWeight: 600, color: 'var(--text-primary)' }}
                          >
                            {inq.property?.title || 'Property'}
                          </Link>
                          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                            Owner: {inq.owner?.name} · Sent {formatDate(inq.createdAt)}
                          </div>
                        </div>
                        <StatusBadge status={inq.status} />
                      </div>
                      <p className="inquiry-card__msg">{inq.message}</p>
                      {inq.ownerNote && (
                        <div className="inquiry-card__note">
                          <strong>Owner Reply:</strong> {inq.ownerNote}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      ) : activeTab === 'favourites' ? (
        favourites.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Your favourites list is empty"
            description="Browse verified properties and save the ones that catch your eye."
            action={
              <Link to="/properties" className="btn btn--primary">
                Browse Properties
              </Link>
            }
          />
        ) : (
          <div className="property-grid">
            {favourites.map((fav) => (
              <PropertyCard
                key={fav._id}
                property={fav.property}
                onFavouriteChange={handleFavouriteChange}
              />
            ))}
          </div>
        )
      ) : activeTab === 'inquiries' ? (
        inquiries.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title="No inquiries yet"
            description="Reach out to property owners from any listing page to schedule a tour or ask questions."
            action={
              <Link to="/properties" className="btn btn--primary">
                Find a Property
              </Link>
            }
          />
        ) : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {inquiries.map((inq) => (
              <article key={inq._id} className="inquiry-card">
                <div className="inquiry-card__top">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <Link
                        to={`/properties/${inq.property?._id}`}
                        style={{ fontWeight: 600, fontFamily: 'var(--font-serif)', fontSize: '1.18rem', color: 'var(--text-primary)' }}
                      >
                        {inq.property?.title || 'Unavailable Property'}
                      </Link>
                      {inq.property?._id && (
                        <Link
                          to={`/properties/${inq.property._id}`}
                          aria-label="Open property"
                          style={{ color: 'var(--bg-forest)' }}
                        >
                          <ExternalLink size={14} aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      {inq.property?.location} ·{' '}
                      {inq.property ? formatPrice(inq.property.price, inq.property.listingType) : ''} ·
                      Sent {formatDate(inq.createdAt)}
                    </div>
                  </div>
                  <StatusBadge status={inq.status} />
                </div>

                <p className="inquiry-card__msg">{inq.message}</p>

                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  <strong>Owner / Agent:</strong> {inq.owner?.name} ({inq.owner?.email}
                  {inq.owner?.phone ? ` · ${inq.owner.phone}` : ''})
                </div>

                {inq.ownerNote && (
                  <div className="inquiry-card__note">
                    <strong>Owner Response:</strong> {inq.ownerNote}
                  </div>
                )}
              </article>
            ))}
          </div>
        )
      ) : (
        <ProfilePanel />
      )}
    </DashboardLayout>
  );
}
