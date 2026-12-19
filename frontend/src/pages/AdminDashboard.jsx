import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  LayoutDashboard,
  MessageSquare,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';
import { DonutChart, HorizontalBarChart } from '../components/DashboardCharts';
import api, { getApiError, resolveImageUrl } from '../services/api';
import { capitalize, formatDate, formatPrice } from '../services/formatters';
import { useToast } from '../context/ToastContext';

export default function AdminDashboard() {
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCustomers: 0,
    totalOwners: 0,
    totalProperties: 0,
    pendingProperties: 0,
    approvedProperties: 0,
    rejectedProperties: 0,
    totalInquiries: 0,
  });
  const [properties, setProperties] = useState([]);
  const [users, setUsers] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [propFilter, setPropFilter] = useState('all');
  const [userFilter, setUserFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const [approveTarget, setApproveTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [dashRes, propsRes, usersRes, inqRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/properties'),
        api.get('/admin/users'),
        api.get('/admin/inquiries'),
      ]);
      setStats(dashRes.data.stats || {});
      setProperties(propsRes.data.properties || []);
      setUsers(usersRes.data.users || []);
      setInquiries(inqRes.data.inquiries || []);
    } catch (error) {
      toast.error(getApiError(error, 'Failed to load admin dashboard.'));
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

  const handleApproveConfirm = async () => {
    if (!approveTarget) return;
    try {
      setActionLoading(true);
      await api.put(`/admin/properties/${approveTarget._id}/approve`);
      toast.success(`"${approveTarget.title}" approved and published.`);
      setApproveTarget(null);
      await loadData();
    } catch (error) {
      toast.error(getApiError(error));
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleFeatured = async (prop) => {
    try {
      setActionLoading(true);
      await api.put(`/admin/properties/${prop._id}/approve`, { featured: !prop.featured });
      toast.success(!prop.featured ? 'Marked as featured.' : 'Removed from featured.');
      await loadData();
    } catch (error) {
      toast.error(getApiError(error));
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectConfirm = async () => {
    if (!rejectTarget) return;
    try {
      setActionLoading(true);
      await api.put(`/admin/properties/${rejectTarget._id}/reject`, {
        reason: rejectReason.trim(),
      });
      toast.success(`"${rejectTarget.title}" rejected.`);
      setRejectTarget(null);
      setRejectReason('');
      await loadData();
    } catch (error) {
      toast.error(getApiError(error));
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      setActionLoading(true);
      await api.delete(`/admin/properties/${deleteTarget._id}`);
      toast.success('Property deleted from platform.');
      setDeleteTarget(null);
      await loadData();
    } catch (error) {
      toast.error(getApiError(error));
    } finally {
      setActionLoading(false);
    }
  };

  const filteredProps =
    propFilter === 'all' ? properties : properties.filter((p) => p.status === propFilter);
  const filteredUsers =
    userFilter === 'all' ? users : users.filter((u) => u.role === userFilter);
  const pendingQueue = properties.filter((p) => p.status === 'pending');

  // Real-data report aggregations
  const cityCounts = properties.reduce((acc, p) => {
    const city = p.location || 'Other';
    acc[city] = (acc[city] || 0) + 1;
    return acc;
  }, {});
  const cityChartItems = Object.entries(cityCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([city, count], idx) => ({
      label: city,
      value: count,
      colorClass: idx % 2 === 0 ? '' : 'bar-chart__fill--terracotta',
    }));

  const inqStatusCounts = [
    {
      label: 'Pending',
      value: inquiries.filter((i) => i.status === 'pending').length,
      colorClass: 'bar-chart__fill--amber',
    },
    {
      label: 'Responded',
      value: inquiries.filter((i) => i.status === 'responded').length,
      colorClass: '',
    },
    {
      label: 'Closed',
      value: inquiries.filter((i) => i.status === 'closed').length,
      colorClass: 'bar-chart__fill--charcoal',
    },
  ];

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'users', label: 'User Management', icon: Users, count: stats.totalUsers },
    { id: 'properties', label: 'Property Management', icon: Building2, count: stats.totalProperties },
    { id: 'approvals', label: 'Pending Approvals', icon: Clock, count: stats.pendingProperties },
    { id: 'inquiries', label: 'Inquiries', icon: MessageSquare, count: stats.totalInquiries },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
  ];

  const titles = {
    overview: 'Admin Overview',
    users: 'User Management',
    properties: 'Property Management',
    approvals: 'Pending Approvals',
    inquiries: 'Platform Inquiries',
    reports: 'Platform Reports',
  };

  const renderApprovalsTable = (rows) => (
    <div className="table-wrapper" tabIndex="0" role="region" aria-label="Pending property approvals">
      <table className="data-table">
        <thead>
          <tr>
            <th>Property</th>
            <th>Owner</th>
            <th>Location</th>
            <th>Price (INR)</th>
            <th>Submitted</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((prop) => (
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
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {capitalize(prop.propertyType)} · {prop.listingType === 'rent' ? 'Rent' : 'Buy'}
                    </div>
                  </div>
                </div>
              </td>
              <td>
                <div style={{ fontWeight: 600 }}>{prop.owner?.name}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {prop.owner?.email}
                </div>
              </td>
              <td>{prop.location}</td>
              <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                {formatPrice(prop.price, prop.listingType)}
              </td>
              <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                {formatDate(prop.createdAt)}
              </td>
              <td>
                <div className="table-actions">
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    disabled={actionLoading}
                    onClick={() => setApproveTarget(prop)}
                  >
                    <Check size={13} aria-hidden="true" />
                    Approve
                  </button>
                  <button
                    type="button"
                    className="btn btn--danger btn--sm"
                    disabled={actionLoading}
                    onClick={() => {
                      setRejectTarget(prop);
                      setRejectReason('');
                    }}
                  >
                    <X size={13} aria-hidden="true" />
                    Reject
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <DashboardLayout
      title={titles[activeTab]}
      roleLabel="Administrator"
      theme="charcoal"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {loading ? (
        <LoadingSpinner label="Loading platform records..." />
      ) : activeTab === 'overview' ? (
        <>
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
            <div className="stat-card">
              <div>
                <div className="stat-card__label">Total Users</div>
                <div className="stat-card__value">{stats.totalUsers}</div>
              </div>
              <Users size={20} strokeWidth={1.6} className="stat-card__icon" aria-hidden="true" />
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-card__label">Total Customers</div>
                <div className="stat-card__value">{stats.totalCustomers}</div>
              </div>
              <UserCheck size={20} strokeWidth={1.6} className="stat-card__icon" aria-hidden="true" />
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-card__label">Total Owners</div>
                <div className="stat-card__value">{stats.totalOwners}</div>
              </div>
              <Building2 size={20} strokeWidth={1.6} className="stat-card__icon stat-card__icon--accent" aria-hidden="true" />
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-card__label">Total Properties</div>
                <div className="stat-card__value">{stats.totalProperties}</div>
              </div>
              <Building2 size={20} strokeWidth={1.6} className="stat-card__icon" aria-hidden="true" />
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-card__label">Pending Approvals</div>
                <div className="stat-card__value">{stats.pendingProperties}</div>
              </div>
              <Clock size={20} strokeWidth={1.6} className="stat-card__icon stat-card__icon--accent" aria-hidden="true" />
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-card__label">Approved Properties</div>
                <div className="stat-card__value">{stats.approvedProperties}</div>
              </div>
              <CheckCircle2 size={20} strokeWidth={1.6} className="stat-card__icon" aria-hidden="true" />
            </div>
          </div>

          <div className="panel">
            <div className="panel__header">
              <h2>Pending Approvals ({pendingQueue.length})</h2>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => setActiveTab('approvals')}
              >
                Open Queue
              </button>
            </div>
            {pendingQueue.length === 0 ? (
              <div className="panel__body">
                <EmptyState
                  icon={CheckCircle2}
                  title="All listings reviewed"
                  description="There are no pending properties waiting for verification."
                />
              </div>
            ) : (
              renderApprovalsTable(pendingQueue.slice(0, 5))
            )}
          </div>
        </>
      ) : activeTab === 'approvals' ? (
        <div className="panel">
          <div className="panel__header">
            <h2>Pending Property Approvals</h2>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              {pendingQueue.length} awaiting review
            </span>
          </div>
          {pendingQueue.length === 0 ? (
            <div className="panel__body">
              <EmptyState
                icon={CheckCircle2}
                title="No pending approvals"
                description="Every submitted listing has been reviewed."
              />
            </div>
          ) : (
            renderApprovalsTable(pendingQueue)
          )}
        </div>
      ) : activeTab === 'properties' ? (
        <div className="panel">
          <div className="panel__header">
            <div className="filter-pills" role="group" aria-label="Filter properties by status">
              {['all', 'pending', 'approved', 'rejected'].map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`filter-pill ${propFilter === st ? 'filter-pill--active' : ''}`}
                  onClick={() => setPropFilter(st)}
                >
                  {capitalize(st)}
                </button>
              ))}
            </div>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              {filteredProps.length} listings
            </span>
          </div>

          {filteredProps.length === 0 ? (
            <div className="panel__body">
              <EmptyState
                icon={Building2}
                title="No properties in this view"
                description="Switch status filters to view other properties."
              />
            </div>
          ) : (
            <div className="table-wrapper" tabIndex="0" role="region" aria-label="All platform properties">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Property</th>
                    <th>Owner</th>
                    <th>Location</th>
                    <th>Price (INR)</th>
                    <th>Status</th>
                    <th>Featured</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProps.map((prop) => (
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
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                              {capitalize(prop.propertyType)} · {prop.listingType === 'rent' ? 'Rent' : 'Buy'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>{prop.owner?.name}</td>
                      <td>{prop.location}</td>
                      <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {formatPrice(prop.price, prop.listingType)}
                      </td>
                      <td>
                        <StatusBadge status={prop.status} />
                      </td>
                      <td>
                        {prop.status === 'approved' ? (
                          <button
                            type="button"
                            className={`filter-pill ${prop.featured ? 'filter-pill--active' : ''}`}
                            disabled={actionLoading}
                            onClick={() => handleToggleFeatured(prop)}
                          >
                            {prop.featured ? 'Featured' : 'Feature'}
                          </button>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>—</span>
                        )}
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
                          {prop.status !== 'approved' && (
                            <button
                              type="button"
                              className="btn btn--primary btn--sm"
                              disabled={actionLoading}
                              onClick={() => setApproveTarget(prop)}
                            >
                              Approve
                            </button>
                          )}
                          {prop.status !== 'rejected' && (
                            <button
                              type="button"
                              className="btn btn--outline btn--sm"
                              disabled={actionLoading}
                              onClick={() => {
                                setRejectTarget(prop);
                                setRejectReason(prop.rejectionReason || '');
                              }}
                            >
                              Reject
                            </button>
                          )}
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
      ) : activeTab === 'users' ? (
        <div className="panel">
          <div className="panel__header">
            <div className="filter-pills" role="group" aria-label="Filter users by role">
              {['all', 'customer', 'owner', 'admin'].map((r) => (
                <button
                  key={r}
                  type="button"
                  className={`filter-pill ${userFilter === r ? 'filter-pill--active' : ''}`}
                  onClick={() => setUserFilter(r)}
                >
                  {capitalize(r)}
                </button>
              ))}
            </div>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              {filteredUsers.length} users
            </span>
          </div>

          <div className="table-wrapper" tabIndex="0" role="region" aria-label="Registered users table">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u._id}>
                    <td style={{ fontWeight: 600 }}>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.phone}</td>
                    <td>
                      <StatusBadge status={u.role} />
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>{formatDate(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === 'inquiries' ? (
        <div className="panel">
          <div className="panel__header">
            <h2>All Platform Inquiries ({inquiries.length})</h2>
          </div>
          {inquiries.length === 0 ? (
            <div className="panel__body">
              <EmptyState
                icon={MessageSquare}
                title="No inquiries yet"
                description="Customer inquiries across Maharashtra listings will appear here."
              />
            </div>
          ) : (
            <div className="table-wrapper" tabIndex="0" role="region" aria-label="All platform inquiries">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Property</th>
                    <th>Customer</th>
                    <th>Owner</th>
                    <th>Message</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {inquiries.map((inq) => (
                    <tr key={inq._id}>
                      <td style={{ fontWeight: 600 }}>{inq.property?.title || 'Deleted property'}</td>
                      <td>
                        <div>{inq.customer?.name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {inq.customer?.email}
                        </div>
                      </td>
                      <td>
                        <div>{inq.owner?.name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {inq.owner?.email}
                        </div>
                      </td>
                      <td style={{ maxWidth: 280, color: 'var(--text-secondary)' }}>{inq.message}</td>
                      <td>
                        <StatusBadge status={inq.status} />
                      </td>
                      <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        {formatDate(inq.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* Reports Tab — Live Database Analytics */
        <div className="charts-grid">
          <div className="panel" style={{ marginBottom: 0 }}>
            <div className="panel__header">
              <h2>Property Approval Distribution</h2>
            </div>
            <div className="panel__body">
              <DonutChart
                centerLabel="Properties"
                segments={[
                  { label: 'Approved', value: stats.approvedProperties, color: '#244638' },
                  { label: 'Pending Review', value: stats.pendingProperties, color: '#B8795B' },
                  { label: 'Rejected', value: stats.rejectedProperties, color: '#9A4439' },
                ]}
              />
            </div>
          </div>

          <div className="panel" style={{ marginBottom: 0 }}>
            <div className="panel__header">
              <h2>User Roles Overview</h2>
            </div>
            <div className="panel__body">
              <DonutChart
                centerLabel="Users"
                segments={[
                  { label: 'Customers', value: stats.totalCustomers, color: '#244638' },
                  { label: 'Owners / Agents', value: stats.totalOwners, color: '#B8795B' },
                  {
                    label: 'Admins',
                    value: Math.max(0, stats.totalUsers - stats.totalCustomers - stats.totalOwners),
                    color: '#252923',
                  },
                ]}
              />
            </div>
          </div>

          <div className="panel" style={{ marginBottom: 0 }}>
            <div className="panel__header">
              <h2>Listings by Maharashtra City</h2>
            </div>
            <div className="panel__body">
              <HorizontalBarChart items={cityChartItems} emptyText="No properties recorded yet." />
            </div>
          </div>

          <div className="panel" style={{ marginBottom: 0 }}>
            <div className="panel__header">
              <h2>Inquiry Status Summary</h2>
            </div>
            <div className="panel__body">
              <HorizontalBarChart items={inqStatusCounts} emptyText="No inquiries recorded yet." />
            </div>
          </div>
        </div>
      )}

      {/* Approve Confirmation Dialog */}
      <ConfirmModal
        open={Boolean(approveTarget)}
        title="Approve property listing?"
        message={`"${approveTarget?.title}" in ${approveTarget?.location} will be published publicly on EstateHub.`}
        confirmLabel="Approve & Publish"
        variant="primary"
        loading={actionLoading}
        onConfirm={handleApproveConfirm}
        onCancel={() => setApproveTarget(null)}
      />

      {/* Reject Reason Dialog */}
      <ConfirmModal
        open={Boolean(rejectTarget)}
        title="Reject property listing?"
        message={`Add an optional note so the owner can update and resubmit "${rejectTarget?.title}".`}
        confirmLabel="Reject Listing"
        loading={actionLoading}
        onConfirm={handleRejectConfirm}
        onCancel={() => setRejectTarget(null)}
      >
        <div className="form-field" style={{ marginTop: '1rem', marginBottom: 0 }}>
          <label htmlFor="reject-reason">Rejection Reason (optional)</label>
          <textarea
            id="reject-reason"
            className="textarea"
            placeholder="e.g., Please upload clearer exterior photographs and verify the full address."
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
        </div>
      </ConfirmModal>

      {/* Delete Confirmation Dialog */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete listing permanently?"
        message={`This permanently removes "${deleteTarget?.title}" and its associated favourites and inquiries.`}
        confirmLabel="Delete Listing"
        loading={actionLoading}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
}
