import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Building2, LayoutGrid, List, RotateCcw, SlidersHorizontal } from 'lucide-react';
import api, { getApiError } from '../services/api';
import { MAHARASHTRA_LOCATIONS, PROPERTY_TYPES } from '../services/formatters';
import { useToast } from '../context/ToastContext';
import PropertyCard from '../components/PropertyCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const EMPTY_FILTERS = {
  location: '',
  listingType: '',
  propertyType: '',
  minPrice: '',
  maxPrice: '',
  bedrooms: '',
  bathrooms: '',
  minArea: '',
  sort: 'latest',
};

export default function PropertiesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const toast = useToast();

  const [formFilters, setFormFilters] = useState(() => ({
    location: searchParams.get('location') || '',
    listingType: searchParams.get('listingType') || '',
    propertyType: searchParams.get('propertyType') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    bedrooms: searchParams.get('bedrooms') || '',
    bathrooms: searchParams.get('bathrooms') || '',
    minArea: searchParams.get('minArea') || '',
    sort: searchParams.get('sort') || 'latest',
  }));
  const [properties, setProperties] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1, limit: 9 });
  const [loading, setLoading] = useState(true);
  const [layout, setLayout] = useState('grid');

  const currentPage = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
  const searchKey = searchParams.toString();

  useEffect(() => {
    const id = setTimeout(() => {
      setFormFilters({
        location: searchParams.get('location') || '',
        listingType: searchParams.get('listingType') || '',
        propertyType: searchParams.get('propertyType') || '',
        minPrice: searchParams.get('minPrice') || '',
        maxPrice: searchParams.get('maxPrice') || '',
        bedrooms: searchParams.get('bedrooms') || '',
        bathrooms: searchParams.get('bathrooms') || '',
        minArea: searchParams.get('minArea') || '',
        sort: searchParams.get('sort') || 'latest',
      });
    }, 0);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchKey]);

  const fetchProperties = useCallback(async () => {
    try {
      setLoading(true);
      const query = Object.fromEntries(new URLSearchParams(searchKey).entries());
      query.page = query.page || '1';
      query.limit = '9';

      const { data } = await api.get('/properties', { params: query });
      setProperties(data.properties || []);
      setPagination(data.pagination || { total: 0, page: 1, pages: 1, limit: 9 });
    } catch (error) {
      toast.error(getApiError(error, 'Failed to load properties.'));
      setProperties([]);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchKey]);

  useEffect(() => {
    const id = setTimeout(() => {
      fetchProperties();
    }, 0);
    return () => clearTimeout(id);
  }, [fetchProperties]);

  const applyFilters = (e) => {
    e?.preventDefault();
    const next = new URLSearchParams();
    Object.entries(formFilters).forEach(([key, val]) => {
      if (String(val).trim()) next.set(key, String(val).trim());
    });
    next.set('page', '1');
    setSearchParams(next);
  };

  const handleSortChange = (nextSort) => {
    const next = new URLSearchParams(searchParams);
    next.set('sort', nextSort);
    next.set('page', '1');
    setSearchParams(next);
  };

  const handlePageChange = (pageNum) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(pageNum));
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReset = () => {
    setFormFilters(EMPTY_FILTERS);
    setSearchParams({});
  };

  return (
    <>
      <div className="page-banner">
        <div className="container">
          <span className="eyebrow">Maharashtra Collection</span>
          <h1>Properties &amp; Residences</h1>
          <p>
            Filter verified apartments, bungalows, row houses, and commercial spaces across Pune,
            Mumbai, Nashik, Ahilyanagar, Chhatrapati Sambhajinagar, and Nagpur.
          </p>
        </div>
      </div>

      <div className="container catalog-layout">
        <aside className="filter-panel" aria-label="Property filters">
          <div className="filter-panel__head">
            <h2>
              <SlidersHorizontal size={15} aria-hidden="true" />
              Refine Search
            </h2>
            <button type="button" className="btn btn--ghost btn--sm" onClick={handleReset}>
              <RotateCcw size={13} aria-hidden="true" />
              Reset
            </button>
          </div>

          <search>
            <form onSubmit={applyFilters}>
              <div className="filter-group">
                <label htmlFor="filter-location">Location</label>
                <input
                  id="filter-location"
                  type="search"
                  list="catalog-cities"
                  className="input"
                  placeholder="e.g., Pune, Mumbai, Nashik"
                  value={formFilters.location}
                  onChange={(e) => setFormFilters((f) => ({ ...f, location: e.target.value }))}
                />
                <datalist id="catalog-cities">
                  {MAHARASHTRA_LOCATIONS.map((c) => (
                    <option key={c.name} value={c.name} />
                  ))}
                </datalist>
              </div>

              <div className="filter-group">
                <label htmlFor="filter-listing-type">Buy / Rent</label>
                <select
                  id="filter-listing-type"
                  className="select"
                  value={formFilters.listingType}
                  onChange={(e) => setFormFilters((f) => ({ ...f, listingType: e.target.value }))}
                >
                  <option value="">All Listings</option>
                  <option value="buy">Buy</option>
                  <option value="rent">Rent</option>
                </select>
              </div>

              <div className="filter-group">
                <label htmlFor="filter-property-type">Property Type</label>
                <select
                  id="filter-property-type"
                  className="select"
                  value={formFilters.propertyType}
                  onChange={(e) => setFormFilters((f) => ({ ...f, propertyType: e.target.value }))}
                >
                  <option value="">All Categories</option>
                  {PROPERTY_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>Budget Range (₹ INR)</label>
                <div className="filter-row">
                  <input
                    type="number"
                    min="0"
                    className="input"
                    aria-label="Minimum budget in rupees"
                    placeholder="Min ₹"
                    value={formFilters.minPrice}
                    onChange={(e) => setFormFilters((f) => ({ ...f, minPrice: e.target.value }))}
                  />
                  <input
                    type="number"
                    min="0"
                    className="input"
                    aria-label="Maximum budget in rupees"
                    placeholder="Max ₹"
                    value={formFilters.maxPrice}
                    onChange={(e) => setFormFilters((f) => ({ ...f, maxPrice: e.target.value }))}
                  />
                </div>
              </div>

              <div className="filter-row">
                <div className="filter-group">
                  <label htmlFor="filter-beds">Bedrooms</label>
                  <select
                    id="filter-beds"
                    className="select"
                    value={formFilters.bedrooms}
                    onChange={(e) => setFormFilters((f) => ({ ...f, bedrooms: e.target.value }))}
                  >
                    <option value="">Any</option>
                    <option value="1">1+</option>
                    <option value="2">2+</option>
                    <option value="3">3+</option>
                    <option value="4">4+</option>
                  </select>
                </div>

                <div className="filter-group">
                  <label htmlFor="filter-area">Min Area (sq ft)</label>
                  <input
                    id="filter-area"
                    type="number"
                    min="0"
                    className="input"
                    placeholder="e.g., 1200"
                    value={formFilters.minArea}
                    onChange={(e) => setFormFilters((f) => ({ ...f, minArea: e.target.value }))}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn--primary btn--full" style={{ marginTop: '0.4rem' }}>
                Apply Filters
              </button>
            </form>
          </search>
        </aside>

        <div>
          <div className="catalog-toolbar">
            <div className="catalog-toolbar__count">
              Showing <strong>{properties.length}</strong> of{' '}
              <strong>{pagination.total}</strong> approved{' '}
              {pagination.total === 1 ? 'property' : 'properties'}
            </div>

            <div className="catalog-toolbar__controls">
              <label htmlFor="sort-select" className="sr-only">
                Sort properties
              </label>
              <select
                id="sort-select"
                className="select"
                style={{ minHeight: '38px', width: 'auto', fontSize: '0.86rem' }}
                value={formFilters.sort}
                onChange={(e) => handleSortChange(e.target.value)}
              >
                <option value="latest">Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>

              <div className="view-toggle" role="group" aria-label="Layout view">
                <button
                  type="button"
                  className={layout === 'grid' ? 'active' : ''}
                  aria-pressed={layout === 'grid'}
                  aria-label="Grid view"
                  onClick={() => setLayout('grid')}
                >
                  <LayoutGrid size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={layout === 'list' ? 'active' : ''}
                  aria-pressed={layout === 'list'}
                  aria-label="List view"
                  onClick={() => setLayout('list')}
                >
                  <List size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {loading ? (
            <LoadingSpinner label="Finding matching properties..." />
          ) : properties.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No matching properties found"
              description="Try widening your budget, lowering minimum sq ft, or clearing your location filter."
              action={
                <button type="button" className="btn btn--primary" onClick={handleReset}>
                  Clear All Filters
                </button>
              }
            />
          ) : (
            <>
              <div className={layout === 'list' ? 'property-list' : 'property-grid'}>
                {properties.map((property) => (
                  <PropertyCard key={property._id} property={property} layout={layout} />
                ))}
              </div>

              {pagination.pages > 1 && (
                <nav className="pagination" aria-label="Pagination">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => handlePageChange(currentPage - 1)}
                  >
                    Previous
                  </button>

                  {Array.from({ length: pagination.pages }).map((_, idx) => {
                    const pageNum = idx + 1;
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        aria-current={currentPage === pageNum ? 'page' : undefined}
                        onClick={() => handlePageChange(pageNum)}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    disabled={currentPage >= pagination.pages}
                    onClick={() => handlePageChange(currentPage + 1)}
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
