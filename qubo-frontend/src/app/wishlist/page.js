
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart, Trash2, ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ListingCard from '@/components/ListingCard';
import API from '@/lib/api';

export default function WishlistPage() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const token = localStorage.getItem('token');

        if (!token) {
          setError('Please login to view your wishlist.');
          return;
        }

        const response = await API.get('/api/wishlist', {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.data.success) {
          setWishlist(response.data.wishlist || []);
        }
      } catch (err) {
        console.error('Wishlist error:', err);
        setError(err.response?.data?.message || 'Failed to load wishlist.');
      } finally {
        setLoading(false);
      }
    };

    fetchWishlist();
  }, []);

  const handleRemove = async (listingId) => {
    try {
      const token = localStorage.getItem('token');

      await API.delete(`/api/wishlist/${listingId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setWishlist((prev) =>
        prev.filter((item) => item.listingId !== listingId)
      );
    } catch (err) {
      console.error('Remove wishlist error:', err);
      alert('Failed to remove item from wishlist.');
    }
  };

  return (
    <main className="dashboard-page">
      <Navbar />

      <div className="dashboard-container container wishlist-container">

        <Link href="/explore" className="myads-back-link">
          <ArrowLeft size={16} />
          <span>Continue Shopping</span>
        </Link>

        <header className="dash-header">
          <p className="dash-tag">MY ACCOUNT</p>
          <h1 className="dash-title">My Wishlist</h1>
          <p className="dash-subtitle">
            Your favourite listings in one place.
          </p>
        </header>

        {loading ? (
          <div className="wishlist-empty card">
            <p>Loading your wishlist...</p>
          </div>
        ) : error ? (
          <div className="wishlist-empty card">
            <Heart size={48} className="wishlist-empty-icon" />
            <h2>{error}</h2>
            <Link href="/login" className="btn-primary">
              Login
            </Link>
          </div>
        ) : wishlist.length === 0 ? (
          <div className="wishlist-empty card">
            <div className="wishlist-heart-icon">
              <Heart size={38} />
            </div>

            <h2>Your wishlist is empty</h2>

            <p>
              Save listings you love while exploring QUBO.
              You can find all your favourite listings here.
            </p>

            <Link href="/explore" className="btn-primary">
              Explore Listings
            </Link>
          </div>
        ) : (
          <>
            <p className="wishlist-count">
              {wishlist.length} saved listings
            </p>

            <div className="wishlist-grid">
              {wishlist.map((item) => (
                <div className="wishlist-item" key={item.id}>
                  <ListingCard listing={item.listing} />

                  <button
                    className="wishlist-remove-btn"
                    onClick={() => handleRemove(item.listingId)}
                    title="Remove from wishlist"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <Footer />
    </main>
  );
}
