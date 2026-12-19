export default function StatusBadge({ status = 'pending', children }) {
  const normalized = String(status).toLowerCase();
  const variantMap = {
    approved: 'badge--approved',
    responded: 'badge--responded',
    pending: 'badge--pending',
    rejected: 'badge--rejected',
    closed: 'badge--closed',
    buy: 'badge--buy',
    rent: 'badge--rent',
    featured: 'badge--featured',
    customer: 'badge--role',
    owner: 'badge--approved',
    admin: 'badge--buy',
  };

  const cls = variantMap[normalized] || 'badge--neutral';

  return <span className={`badge ${cls}`}>{children || status}</span>;
}
