import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  LayoutDashboard,
  MessageSquare,
  Pencil,
  Plus,
  PlusCircle,
  Trash2,
  User,
  XCircle,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import PropertyFormModal from '../components/PropertyFormModal';
import ConfirmModal from '../components/ConfirmModal';
import ProfilePanel from '../components/ProfilePanel';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';
import { DonutChart, HorizontalBarChart } from '../components/DashboardCharts';
import api, { getApiError, resolveImageUrl } from '../services/api';
import { capitalize, formatDate, formatPrice } from '../services/formatters';
import { useToast } from '../context/ToastContext';

export default function OwnerDashboard() {
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('overview');
  const [properties, setProperties] = useState([]);
  const [stats, setStats] = useState({ total: 0, approved: 0, pending: 0, rejected: 0, inquiries: 0 });
  const [inquiries, setInquiries] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [noteDrafts, setNoteDrafts] = useState({});
  const [statusDrafts, setStatusDrafts] = useState({});
  const [updatingInqId, setUpdatingInqId] = useState('');

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [propsRes, inqRes] = await Promise.all([
        api.get('/properties/mine'),
        api.get('/inquiries/received'),
      ]);
      setProperties(propsRes.data.properties || []);
      setStats(
        propsRes.data.stats || { total: 0, approved: 0, pending: 0, rejected: 0, inquiries: 0 }
      );
      const fetchedInqs = inqRes.data.inquiries || [];
      setInquiries(fetchedInqs);

      const notes = {};
      const statuses = {};
      fetchedInqs.forEach((item) => {
        notes[item._id] = item.ownerNote || '';
        statuses[item._id] = item.status;
      });
      setNoteDrafts(notes);
      setStatusDrafts(statuses);
    } catch (error) {
      toast.error(getApiError(error, 'Failed to load owner dashboard.'));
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

  const openAddModal = () => {
    setEditingProperty(null);
    setFormOpen(true);
  };

  const openEditModal = (prop) => {
    setEditingProperty(prop);
    setFormOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await api.delete(`/properties/${deleteTarget._id}`);
      toast.success('Property deleted.');
      setDeleteTarget(null);
      await loadData();
    } catch (error) {
      toast.error(getApiError(error));
    } finally {
      setDeleting(false);
    }
  };

  const handleInquiryUpdate = async (inquiryId) => {
    try {
      setUpdatingInqId(inquiryId);
      const { data } = await api.put(`/inquiries/${inquiryId}/status`, {
        status: statusDrafts[inquiryId] || 'responded',
        ownerNote: noteDrafts[inquiryId] || '',
      });
      setInquiries((prev) => prev.map((item) => (item._id === inquiryId ? data.inquiry : item)));
      toast.success(data.message || 'Inquiry updated.');
    } catch (error) {
      toast.error(getApiError(error));
    } finally {
      setUpdatingInqId('');
    }
  };

  const filteredProperties =
    statusFilter === 'all' ? properties : properties.filter((p) => p.status === statusFilter);

  // Real-data category & listing-type breakdown
  const buyCount = properties.filter((p) => p.listingType === 'buy').length;
  const rentCount = properties.filter((p) => p.listingType === 'rent').length;
  const typeCounts = properties.reduce((acc, prop) => {
    acc[prop.propertyType] = (acc[prop.propertyType] || 0) + 1;
    return acc;
  }, {});
  const typeChartItems = [
    { label: 'For Sale (Buy)', value: buyCount, colorClass: '' },
    { label: 'For Rent', value: rentCount, colorClass: 'bar-chart__fill--terracotta' },
    ...Object.entries(typeCounts)
      .slice(0, 3)
      .map(([type, count]) => ({
        label: capitalize(type),
        value: count,
        colorClass: 'bar-chart__fill--charcoal',
      })),
  ];

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'properties', label: 'My Properties', icon: Building2, count: stats.total },
    { id: 'add-property', label: 'Add Property', icon: PlusCircle, onClick: openAddModal },
    { id: 'inquiries', label: 'Inquiries', icon: MessageSquare, count: stats.inquiries },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const titles = {
    overview: 'Portfolio Overview',
    properties: 'My Properties',
    inquiries: 'Received Inquiries',
    profile: 'Profile Settings',
  };

  return (
    <DashboardLayout
      title={titles[activeTab]}
      roleLabel="Owner / Agent"
      theme="forest"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      topbarAction={
        <button type="button" className="btn btn--primary btn--sm" onClick={openAddModal}>
          <Plus size={15} aria-hidden="true" />
          Add Property
        </button>
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading your portfolio..." />
      ) : activeTab === 'overview' ? (
        <>
          <div className="stats-grid stats-grid--5">
            <div className="stat-card">
              <div>
                <div className="stat-card__label">Total Properties</div>
                <div className="stat-card__value">{stats.total}</div>
              </div>
              <Building2 size={20} strokeWidth={1.6} className="stat-card__icon" aria-hidden="true" />
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-card__label">Approved</div>
                <div className="stat-card__value">{stats.approved}</div>
              </div>
              <CheckCircle2 size={20} strokeWidth={1.6} className="stat-card__icon" aria-hidden="true" />
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-card__label">Pending</div>
                <div className="stat-card__value">{stats.pending}</div>
              </div>
              <Clock size={20} strokeWidth={1.6} className="stat-card__icon stat-card__icon--accent" aria-hidden="true" />
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-card__label">Rejected</div>
                <div className="stat-card__value">{stats.rejected}</div>
              </div>
              <XCircle size={20} strokeWidth={1.6} className="stat-card__icon stat-card__icon--muted" aria-hidden="true" />
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-card__label">Total Inquiries</div>
                <div className="stat-card__value">{stats.inquiries}</div>
              </div>
              <MessageSquare size={20} strokeWidth={1.6} className="stat-card__icon stat-card__icon--accent" aria-hidden="true" />
            </div>
          </div>

          {/* Real-data Charts */}
          <div className="charts-grid">
            <div className="panel" style={{ marginBottom: 0 }}>
              <div className="panel__header">
                <h2>Listing Status Breakdown</h2>
              </div>
              <div className="panel__body">
                <DonutChart
                  centerLabel="Listings"
                  segments={[
                    { label: 'Approved', value: stats.approved, color: '#244638' },
                    { label: 'Pending Review', value: stats.pending, color: '#B8795B' },
                    { label: 'Rejected', value: stats.rejected, color: '#9A4439' },
                  ]}
                />
              </div>
            </div>

            <div className="panel" style={{ marginBottom: 0 }}>
              <div className="panel__header">
                <h2>Portfolio Mix</h2>
              </div>
              <div className="panel__body">
                <HorizontalBarChart
                  items={typeChartItems}
                  emptyText="Add your first property to see portfolio breakdown."
                />
              </div>
            </div>
          </div>

          <div className="panel" style={{ marginTop: '1.75rem' }}>
            <div className="panel__header">
              <h2>Recent Property Listings</h2>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => setActiveTab('properties')}
              >
                Manage All
              </button>
            </div>
            {properties.length === 0 ? (
              <div className="panel__body">
                <EmptyState
                  icon={Building2}
                  title="No properties listed yet"
                  description="Add your first property across Maharashtra with photographs and details."
                  action={
                    <button type="button" className="btn btn--primary" onClick={openAddModal}>
                      <Plus size={15} aria-hidden="true" />
                      Add Your First Property
                    </button>
                  }
                />
              </div>
            ) : (
              <div className="table-wrapper" tabIndex="0" role="region" aria-label="Recent owner listings">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Property</th>
                      <th>Type</th>
                      <th>Price (INR)</th>
                      <th>Status</th>
                      <th>Submitted</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {properties.slice(0, 5).map((prop) => (
                      <tr key={prop._id}>
                        <td>
                          <div className="table-property-cell">
                            <img
                              src={resolveImageUrl(prop.images?.[0])}
                              alt=""
                              className="table-thumb"
                            />
                            <div>
                              <Link
                                to={`/properties/${prop._id}`}
                                style={{ fontWeight: 600, color: 'var(--text-primary)' }}
                              >
                                {prop.title}
                              </Link>
                              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                {prop.location}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          {capitalize(prop.propertyType)} · {prop.listingType === 'rent' ? 'Rent' : 'Buy'}
                        </td>
                        <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                          {formatPrice(prop.price, prop.listingType)}
                        </td>
                        <td>
                          <StatusBadge status={prop.status} />
                        </td>
                        <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                          {formatDate(prop.createdAt)}
                        </td>
                        <td>
                          <div className="table-actions">
                            <button
                              type="button"
                              className="btn btn--outline btn--sm"
                              onClick={() => openEditModal(prop)}
                            >
                              <Pencil size={13} aria-hidden="true" />
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn--danger btn--sm"
                              aria-label={`Delete ${prop.title}`}
                              onClick={() => setDeleteTarget(prop)}
                            >
                              <Trash2 size={13} aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="panel">
            <div className="panel__header">
              <h2>Recent Inquiries</h2>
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
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  No customer inquiries received yet.
                </p>
              ) : (
                <div style={{ display: 'grid', gap: '0.9rem' }}>
                  {inquiries.slice(0, 3).map((inq) => (
                    <div key={inq._id} className="inquiry-card">
                      <div className="inquiry-card__top">
                        <div>
                          <div style={{ fontWeight: 600 }}>{inq.property?.title || 'Property'}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            From {inq.customer?.name} · {formatDate(inq.createdAt)}
                          </div>
                        </div>
                        <StatusBadge status={inq.status} />
                      </div>
                      <p className="inquiry-card__msg">{inq.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      ) : activeTab === 'properties' ? (
        <div className="panel">
          <div className="panel__header">
            <div className="filter-pills" role="group" aria-label="Filter listings by status">
              {['all', 'approved', 'pending', 'rejected'].map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`filter-pill ${statusFilter === st ? 'filter-pill--active' : ''}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {capitalize(st)}
                </button>
              ))}
            </div>
            <button type="button" className="btn btn--primary btn--sm" onClick={openAddModal}>
              <Plus size={15} aria-hidden="true" />
              Add Property
            </button>
          </div>

          {filteredProperties.length === 0 ? (
            <div className="panel__body">
              <EmptyState
                icon={Building2}
                title={`No ${statusFilter === 'all' ? '' : statusFilter} listings`}
                description="Create a new listing or switch status filters to see other properties."
                action={
                  <button type="button" className="btn btn--primary" onClick={openAddModal}>
                    Add Property
                  </button>
                }
              />
            </div>
          ) : (
            <div className="table-wrapper" tabIndex="0" role="region" aria-label="All owner properties">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Property</th>
                    <th>Listing</th>
                    <th>Price (INR)</th>
                    <th>Specs</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProperties.map((prop) => (
                    <tr key={prop._id}>
                      <td>
                        <div className="table-property-cell">
                          <img src={resolveImageUrl(prop.images?.[0])} alt="" className="table-thumb" />
                          <div>
                            <Link
                              to={`/properties/${prop._id}`}
                              style={{ fontWeight: 600, color: 'var(--text-primary)' }}
                            >
                              {prop.title}
                            </Link>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              {prop.location}
                            </div>
                            {prop.status === 'rejected' && prop.rejectionReason && (
                              <div style={{ fontSize: '0.78rem', color: 'var(--status-rejected-fg)', marginTop: '0.2rem' }}>
                                Reason: {prop.rejectionReason}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <StatusBadge status={prop.listingType}>
                          {prop.listingType === 'rent' ? 'Rent' : 'Buy'}
                        </StatusBadge>
                      </td>
                      <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {formatPrice(prop.price, prop.listingType)}
                      </td>
                      <td style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                        {prop.bedrooms} Bed · {prop.bathrooms} Bath · {prop.area} sq ft
                      </td>
                      <td>
                        <StatusBadge status={prop.status} />
                      </td>
                      <td>
                        <div className="table-actions">
                          <Link
                            to={`/properties/${prop._id}`}
                            className="btn btn--ghost btn--sm"
                            aria-label={`View ${prop.title}`}
                          >
                            <ExternalLink size={14} aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            className="btn btn--outline btn--sm"
                            onClick={() => openEditModal(prop)}
                          >
                            <Pencil size={13} aria-hidden="true" />
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn--danger btn--sm"
                            aria-label={`Delete ${prop.title}`}
                            onClick={() => setDeleteTarget(prop)}
                          >
                            <Trash2 size={13} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : activeTab === 'inquiries' ? (
        inquiries.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title="No inquiries received yet"
            description="When customers inquire about your approved listings, their messages will appear here."
          />
        ) : (
          <div style={{ display: 'grid', gap: '1.1rem' }}>
            {inquiries.map((inq) => (
              <article key={inq._id} className="inquiry-card">
                <div className="inquiry-card__top">
                  <div>
                    <Link
                      to={`/properties/${inq.property?._id}`}
                      style={{ fontFamily: 'var(--font-serif)', fontSize: '1.18rem', fontWeight: 500 }}
                    >
                      {inq.property?.title || 'Property'}
                    </Link>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                      From <strong>{inq.customer?.name}</strong> ({inq.customer?.email}
                      {inq.customer?.phone ? ` · ${inq.customer.phone}` : ''}) · {formatDate(inq.createdAt)}
                    </div>
                  </div>
                  <StatusBadge status={inq.status} />
                </div>

                <p className="inquiry-card__msg">{inq.message}</p>

                <div className="form-grid-2" style={{ alignItems: 'end' }}>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label htmlFor={`note-${inq._id}`}>Response Note</label>
                    <textarea
                      id={`note-${inq._id}`}
                      className="textarea"
                      rows={2}
                      style={{ minHeight: '58px', paddingBlock: '0.55rem' }}
                      placeholder="e.g., Site visit confirmed for Saturday at 11:00 AM."
                      value={noteDrafts[inq._id] ?? ''}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({ ...prev, [inq._id]: e.target.value }))
                      }
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                    <label htmlFor={`status-${inq._id}`} className="sr-only">
                      Inquiry status
                    </label>
                    <select
                      id={`status-${inq._id}`}
                      className="select"
                      value={statusDrafts[inq._id] || inq.status}
                      onChange={(e) =>
                        setStatusDrafts((prev) => ({ ...prev, [inq._id]: e.target.value }))
                      }
                    >
                      <option value="pending">Pending</option>
                      <option value="responded">Responded</option>
                      <option value="closed">Closed</option>
                    </select>
                    <button
                      type="button"
                      className="btn btn--primary"
                      disabled={updatingInqId === inq._id}
                      onClick={() => handleInquiryUpdate(inq._id)}
                    >
                      {updatingInqId === inq._id ? 'Saving...' : 'Update'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )
      ) : (
        <ProfilePanel />
      )}

      <PropertyFormModal
        key={formOpen ? editingProperty?._id || 'new-property' : 'closed'}
        open={formOpen}
        property={editingProperty}
        onClose={() => setFormOpen(false)}
        onSaved={loadData}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete property listing?"
        message={`This will permanently remove "${deleteTarget?.title}" along with its saved favourites and inquiries.`}
        confirmLabel="Delete Property"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
}
