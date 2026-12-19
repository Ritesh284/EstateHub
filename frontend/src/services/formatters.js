export const formatPrice = (price, listingType = 'buy') => {
  const numeric = Number(price) || 0;
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(numeric);

  return listingType === 'rent' ? `${formatted}/month` : formatted;
};

export const formatCompactINR = (price) => {
  const numeric = Number(price) || 0;
  if (numeric >= 10000000) {
    return `₹${(numeric / 10000000).toFixed(numeric % 10000000 === 0 ? 0 : 2)} Cr`;
  }
  if (numeric >= 100000) {
    return `₹${(numeric / 100000).toFixed(numeric % 100000 === 0 ? 0 : 1)} L`;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(numeric);
};

export const formatNumber = (value) => {
  return new Intl.NumberFormat('en-IN').format(Number(value) || 0);
};

export const formatDate = (dateString) => {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const capitalize = (text = '') =>
  text ? text.charAt(0).toUpperCase() + text.slice(1) : '';

export const PROPERTY_TYPES = [
  { value: 'apartment', label: 'Apartment' },
  { value: 'house', label: 'Independent House' },
  { value: 'villa', label: 'Villa & Bungalow' },
  { value: 'condo', label: 'Flat / Condo' },
  { value: 'townhouse', label: 'Row House' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'land', label: 'Plot / Land' },
];

export const MAHARASHTRA_LOCATIONS = [
  {
    name: 'Pune',
    tagline: 'Tree-lined avenues & hill-facing homes',
    image: '/images/hero-maharashtra.jpg',
  },
  {
    name: 'Mumbai',
    tagline: 'Coastal residences & skyline living',
    image: '/images/prop-mh-living.jpg',
  },
  {
    name: 'Nashik',
    tagline: 'Calm vineyard villas & spacious plots',
    image: '/images/hero-residence.jpg',
  },
  {
    name: 'Ahilyanagar',
    tagline: 'Quiet heritage neighbourhoods & row homes',
    image: '/images/prop-townhouse.jpg',
  },
  {
    name: 'Chhatrapati Sambhajinagar',
    tagline: 'Garden apartments & growing suburbs',
    image: '/images/prop-interior.jpg',
  },
  {
    name: 'Nagpur',
    tagline: 'Leafy bungalows & boutique workspaces',
    image: '/images/prop-commercial.jpg',
  },
];

export const COMMON_AMENITIES = [
  'Private Garden',
  'Pool',
  'Gym Access',
  'Garage',
  'Balcony',
  'Smart Home',
  'Central AC',
  'Pet Friendly',
  'Security System',
  'EV Charging',
  'High-Speed Fiber',
  'Concierge',
  'In-Unit Laundry',
  'Solar Panels',
  'Home Office',
  'Rainwater Harvesting',
];

export const getDashboardPathByRole = (role) => {
  if (role === 'admin') return '/dashboard/admin';
  if (role === 'owner') return '/dashboard/owner';
  return '/dashboard/customer';
};
