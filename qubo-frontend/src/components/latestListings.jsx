'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import API from '@/lib/api';
import GlowEffect from './glowEffect';
import ListingCard from './ListingCard';

export default function LatestListings({ initialListings = [] }) {
  const [listings, setListings] = useState(initialListings);
  const [wishlistedIds, setWishlistedIds] = useState(new Set());
  const [selectedLocation, setSelectedLocation] = useState('All Locations');
  const [selectedState, setSelectedState] = useState('');
  const [visibleCount, setVisibleCount] = useState(8);
  const [loading, setLoading] = useState(initialListings.length === 0);
  const [error, setError] = useState('');

  useEffect(() => {
    const savedLoc = localStorage.getItem('qubo-location') || 'All Locations';
    const savedState = localStorage.getItem('qubo-state') || '';
    setSelectedLocation(savedLoc);
    setSelectedState(savedState);

    const onLocationChange = (e) => {
      const detail = e.detail;
      if (typeof detail === 'object' && detail !== null) {
        setSelectedLocation(detail.city || 'All Locations');
        setSelectedState(detail.state || '');
      } else {
        setSelectedLocation(detail || 'All Locations');
        setSelectedState('');
      }
      setVisibleCount(8);
    };

    window.addEventListener('qubo-location-changed', onLocationChange);
    return () => window.removeEventListener('qubo-location-changed', onLocationChange);
  }, []);

  const fetchListings = async (city = selectedLocation, stateName = selectedState) => {
    try {
      if (listings.length === 0) setLoading(true);
      setError('');
      const params = { limit: 24, page: 1, sort: 'newest' };

      // Show nearby ads first, then farther ads after
      if (city && city !== 'All Locations') {
        params.nearCity = city;
      }
      if (stateName) {
        params.nearState = stateName;
      }

      const response = await API.get('/api/listings', { params });
      if (response.data.success) {
        setListings(response.data.listings || []);
      }
    } catch (err) {
      console.error('Failed to fetch listings:', err);
      if (listings.length === 0) {
        setError('Unable to load listings. Please make sure the backend server is running.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings(selectedLocation, selectedState);
  }, [selectedLocation, selectedState]);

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
    } catch (error) {
      console.error('Wishlist update error:', error);
    }
  };

  const visibleListings = listings.slice(0, visibleCount);
  const hasMore = listings.length > visibleCount;

  return (
    <section className='latest-section' aria-labelledby='latest-heading'>
      <div className='container'>
        <div className='section-header'>
          <div>
            <p className='section-tag'>RECOMMENDATIONS</p>
            <h2 id='latest-heading' className='section-title'>
              Fresh <span className='gradient-text-accent'>Recommendations</span>
            </h2>
            {selectedLocation !== 'All Locations' && (
              <p className='section-desc' style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <MapPin size={14} className='loc-icon' />
                <span>Showing ads near {selectedLocation} first, followed by other cities</span>
              </p>
            )}
          </div>

          <Link href='/explore' className='view-all-link'>
            <span>Explore All Ads</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className='listings-grid'>
          {loading ? (
            <p>Loading recommendations...</p>
          ) : error ? (
            <div style={{ gridColumn: '1 / -1' }}>
              <p style={{ color: 'var(--muted)', marginBottom: '10px' }}>{error}</p>
              <button
                type='button'
                className='btn-secondary'
                onClick={() => fetchListings(selectedLocation, selectedState)}
              >
                Retry
              </button>
            </div>
          ) : visibleListings.length === 0 ? (
            <p style={{ color: 'var(--muted)' }}>No active ads available yet.</p>
          ) : (
            visibleListings.map((item) => (
              <GlowEffect key={item.id} className='listing-glow-wrap'>
                <ListingCard
                  listing={item}
                  isWishlisted={wishlistedIds.has(Number(item.id))}
                  onToggleWishlist={handleToggleWishlist}
                />
              </GlowEffect>
            ))
          )}
        </div>

        {hasMore && (
          <div style={{ textAlign: 'center', marginTop: '36px' }}>
            <button
              type='button'
              className='btn-secondary'
              onClick={() => setVisibleCount((c) => c + 8)}
            >
              Load More Ads
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
