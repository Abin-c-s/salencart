'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ListingCard from '@/components/ListingCard';
import FilterSidebar from '@/components/FilterSidebar';
import Pagination from '@/components/Pagination';
import ExploreHeader from '@/components/ExploreHeader';
import EmptyState from '@/components/EmptyState';
import API from '@/lib/api';

const ITEMS_PER_PAGE = 6;

function ExploreContent({ initialCategory, initialSearch, initialLocation }) {
  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState(initialSearch);
  const [location, setLocation] = useState(initialLocation || 'All Locations');
  const [nearLocation, setNearLocation] = useState({ city: '', state: '' });
  const [condition, setCondition] = useState('All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [extraFilters, setExtraFilters] = useState({});
  const [sortBy, setSortBy] = useState('nearby');
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const [listings, setListings] = useState([]);
  const [wishlistedIds, setWishlistedIds] = useState(new Set());
  const [categories, setCategories] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const savedCity = localStorage.getItem('qubo-location') || '';
    const savedState = localStorage.getItem('qubo-state') || '';
    if (savedCity && savedCity !== 'All Locations') {
      setNearLocation({ city: savedCity, state: savedState });
    }

    const onLocationChange = (e) => {
      const detail = e.detail;
      const nextCity =
        typeof detail === 'object' && detail !== null
          ? detail.city || 'All Locations'
          : detail || 'All Locations';
      const nextState =
        typeof detail === 'object' && detail !== null ? detail.state || '' : '';

      setNearLocation({
        city: nextCity !== 'All Locations' ? nextCity : '',
        state: nextState,
      });
      setLocation('All Locations');
      setCurrentPage(1);
    };

    window.addEventListener('qubo-location-changed', onLocationChange);
    return () => window.removeEventListener('qubo-location-changed', onLocationChange);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    API.get('/api/wishlist', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        const ids = (res.data?.wishlist || []).map((item) => Number(item.listingId));
        setWishlistedIds(new Set(ids));
      })
      .catch(() => {});
  }, []);

  const handleToggleWishlist = async (listingId, currentlySaved) => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      if (currentlySaved) {
        await API.delete(`/api/wishlist/${listingId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setWishlistedIds((prev) => {
          const next = new Set(prev);
          next.delete(Number(listingId));
          return next;
        });
      } else {
        await API.post(
          `/api/wishlist/${listingId}`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setWishlistedIds((prev) => new Set(prev).add(Number(listingId)));
      }
    } catch (err) {
      console.error('Wishlist update error:', err);
    }
  };

  useEffect(() => {
    API.get('/api/categories')
      .then((res) => {
        if (res.data?.success) {
          setCategories(res.data.categories || []);
        }
      })
      .catch((err) => console.error('Category fetch error:', err));
  }, []);

  const selectedCategoryId = useMemo(() => {
    if (category === 'all') return '';
    return categories.find((cat) => cat.slug === category)?.id || '';
  }, [category, categories]);

  useEffect(() => {
    if (category !== 'all' && categories.length > 0 && !selectedCategoryId) {
      setCategory('all');
    }
  }, [category, categories, selectedCategoryId]);

  useEffect(() => {
    if (category !== 'all' && !selectedCategoryId) return;

    const fetchListings = async () => {
      try {
        setLoading(true);
        setError('');

        const params = {
          page: currentPage,
          limit: ITEMS_PER_PAGE,
          sort: sortBy,
        };

        if (search.trim()) params.search = search.trim();
        if (selectedCategoryId) params.categoryId = selectedCategoryId;
        if (minPrice !== '') params.minPrice = minPrice;
        if (maxPrice !== '') params.maxPrice = maxPrice;
        if (condition !== 'All') params.condition = condition;

        if (location !== 'All Locations') {
          params.city = location;
        } else if (nearLocation.city) {
          params.nearCity = nearLocation.city;
          if (nearLocation.state) params.nearState = nearLocation.state;
        }

        Object.entries(extraFilters).forEach(([key, val]) => {
          if (Array.isArray(val) && val.length > 0) {
            params[key] = val.join(',');
          } else if (typeof val === 'string' && val.trim()) {
            params[key] = val.trim();
          }
        });

        const response = await API.get('/api/listings', { params });

        if (response.data.success) {
          setListings(response.data.listings || []);
          setTotalCount(response.data.total || 0);
          setTotalPages(response.data.totalPages || 1);
        }
      } catch (err) {
        console.error('Listings fetch error:', err);
        setError(err.response?.data?.message || 'Failed to load listings.');
        setListings([]);
        setTotalCount(0);
        setTotalPages(1);
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, [
    category,
    selectedCategoryId,
    search,
    location,
    nearLocation,
    condition,
    minPrice,
    maxPrice,
    extraFilters,
    sortBy,
    currentPage,
  ]);

  const handleCategorySwitch = (slug) => {
    setCategory(slug);
    setExtraFilters({});
    setCurrentPage(1);
  };

  const handlePriceChange = (type, value) => {
    setCurrentPage(1);
    if (type === 'min') setMinPrice(value);
    if (type === 'max') setMaxPrice(value);
  };

  const handleBudgetPreset = (min, max) => {
    setCurrentPage(1);
    setMinPrice(min);
    setMaxPrice(max);
  };

  const handleExtraFilterChange = (key, value) => {
    setCurrentPage(1);
    setExtraFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setCategory('all');
    setSearch('');
    setLocation('All Locations');
    setCondition('All');
    setMinPrice('');
    setMaxPrice('');
    setExtraFilters({});
    setSortBy('nearby');
    setCurrentPage(1);
  };

  return (
    <div className='container'>
      {/* OLX Horizontal Category Strip */}
      <div className='olx-category-strip' aria-label='Browse by Category'>
        <button
          type='button'
          className={`olx-strip-pill all ${category === 'all' ? 'active' : ''}`}
          onClick={() => handleCategorySwitch('all')}
        >
          ALL CATEGORIES
        </button>

        {categories.map((cat) => (
          <button
            key={cat.id}
            type='button'
            className={`olx-strip-pill ${category === cat.slug ? 'active' : ''}`}
            onClick={() => handleCategorySwitch(cat.slug)}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <ExploreHeader
        count={totalCount}
        location={location}
        sortBy={sortBy}
        onSortChange={(value) => {
          setSortBy(value);
          setCurrentPage(1);
        }}
        isMobileFilterOpen={isMobileFilterOpen}
        onToggleMobileFilter={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
      />

      {search && (
        <p style={{ marginBottom: '20px' }}>
          Search results for: <strong>{search}</strong> ({totalCount} listings)
        </p>
      )}

      <div className='explore-layout'>
        <div className={`filter-sidebar-wrapper ${isMobileFilterOpen ? 'open' : ''}`}>
          <FilterSidebar
            selectedCategory={category}
            onCategoryChange={handleCategorySwitch}
            selectedLocation={location}
            onLocationChange={(value) => {
              setLocation(value);
              setCurrentPage(1);
            }}
            selectedCondition={condition}
            onConditionChange={(value) => {
              setCondition(value);
              setCurrentPage(1);
            }}
            minPrice={minPrice}
            maxPrice={maxPrice}
            onPriceChange={handlePriceChange}
            onBudgetPreset={handleBudgetPreset}
            extraFilters={extraFilters}
            onExtraFilterChange={handleExtraFilterChange}
            onReset={handleReset}
          />
        </div>

        <div className='explore-main'>
          {loading ? (
            <p>Loading listings...</p>
          ) : error ? (
            <p>{error}</p>
          ) : listings.length === 0 ? (
            <EmptyState onReset={handleReset} />
          ) : (
            <>
              <div className='explore-grid'>
                {listings.map((item) => (
                  <ListingCard
                    key={item.id}
                    listing={item}
                    isWishlisted={wishlistedIds.has(Number(item.id))}
                    onToggleWishlist={handleToggleWishlist}
                  />
                ))}
              </div>

              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={(page) => {
                  setCurrentPage(page);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ExploreWrapper() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category') || 'all';
  const searchParam = searchParams.get('search') || '';
  const cityParam = searchParams.get('city') || 'All Locations';

  return (
    <ExploreContent
      key={`${categoryParam}-${searchParam}-${cityParam}`}
      initialCategory={categoryParam}
      initialSearch={searchParam}
      initialLocation={cityParam}
    />
  );
}

export default function ExplorePage() {
  return (
    <main className='explore-page'>
      <Navbar />

      <Suspense
        fallback={
          <div className='container' style={{ padding: '60px 0', textAlign: 'center' }}>
            Loading listings...
          </div>
        }
      >
        <ExploreWrapper />
      </Suspense>

      <Footer />
    </main>
  );
}
