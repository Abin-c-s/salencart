'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, MessageCircle, ArrowRight, Star, UserRound } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import DashboardProfile from '@/components/DashboardProfile';
import DashboardStats from '@/components/DashboardStats';
import DashboardMenu from '@/components/DashboardMenu';
import API from '@/lib/api';

export default function DashboardPage() {
  const router = useRouter();

  const [authenticated, setAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statsData, setStatsData] = useState({
    listingsCount: 0,
    activeAdsCount: 0,
    soldAdsCount: 0,
    messagesCount: 0,
    favoritesCount: 0,
    averageRating: 0,
    totalReviews: 0,
  });

  const [reviewsReceived, setReviewsReceived] = useState([]);
  const [reviewsGiven, setReviewsGiven] = useState([]);
  const [activeReviewTab, setActiveReviewTab] = useState('received');

  useEffect(() => {
    const token = localStorage.getItem('token');

    // 1. If unauthenticated, redirect to login with returnTo=/dashboard
    if (!token) {
      router.replace(`/login?returnTo=${encodeURIComponent('/dashboard')}`);
      return;
    }

    setAuthenticated(true);

    const savedUser = localStorage.getItem('user');
    let parsedUser = null;

    if (savedUser) {
      try {
        parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
      } catch {
        localStorage.removeItem('user');
      }
    }

    const fetchDashboardData = async () => {
      setLoading(true);
      setError('');

      try {
        const headers = { Authorization: `Bearer ${token}` };

        const fetchPromises = [
          API.get('/api/listings/my-listings', { headers }),
          API.get('/api/chats/conversations', { headers }),
          API.get('/api/wishlist', { headers }),
          API.get('/api/reviews/user/given', { headers }),
        ];

        if (parsedUser?.id) {
          fetchPromises.push(API.get(`/api/reviews/${parsedUser.id}`));
        }

        const results = await Promise.allSettled(fetchPromises);
        const failedSources = [];

        // 1. Listings
        const listingsRes = results[0];
        let listings = [];
        if (listingsRes.status === 'fulfilled') {
          listings = listingsRes.value.data?.listings || [];
        } else {
          failedSources.push('My Listings');
          console.error('Failed to load listings:', listingsRes.reason);
        }

        const activeAds = listings.filter((l) => l.status === 'ACTIVE').length;
        const soldAds = listings.filter((l) => l.status === 'SOLD').length;

        // 2. Conversations
        const chatsRes = results[1];
        let conversations = [];
        if (chatsRes.status === 'fulfilled') {
          conversations = chatsRes.value.data?.conversations || [];
        } else {
          failedSources.push('Conversations');
          console.error('Failed to load conversations:', chatsRes.reason);
        }

        // 3. Wishlist
        const wishlistRes = results[2];
        let wishlist = [];
        if (wishlistRes.status === 'fulfilled') {
          wishlist = wishlistRes.value.data?.wishlist || [];
        } else {
          failedSources.push('Wishlist');
          console.error('Failed to load wishlist:', wishlistRes.reason);
        }

        // 4. Given reviews
        const givenRes = results[3];
        if (givenRes.status === 'fulfilled') {
          setReviewsGiven(givenRes.value.data?.reviews || []);
        } else {
          failedSources.push('Reviews Given');
          console.error('Failed to load submitted reviews:', givenRes.reason);
        }

        // 5. Received reviews (if user ID exists)
        let averageRating = 0;
        let totalReviews = 0;

        if (parsedUser?.id && results[4]) {
          const receivedRes = results[4];
          if (receivedRes.status === 'fulfilled') {
            averageRating = Number(receivedRes.value.data?.averageRating || 0);
            totalReviews = Number(receivedRes.value.data?.totalReviews || 0);
            setReviewsReceived(receivedRes.value.data?.reviews || []);
          } else {
            failedSources.push('Reviews Received');
            console.error('Failed to load received reviews:', receivedRes.reason);
          }
        }

        // Keep successfully loaded data visible
        setStatsData({
          listingsCount: listings.length,
          activeAdsCount: activeAds,
          soldAdsCount: soldAds,
          messagesCount: conversations.length,
          favoritesCount: wishlist.length,
          averageRating,
          totalReviews,
        });

        // Surface useful message if any API request failed
        if (failedSources.length > 0) {
          setError(
            `Unable to load: ${failedSources.join(', ')}. Successfully loaded sections remain available.`
          );
        }
      } catch (err) {
        console.error('Dashboard data fetch error:', err);
        setError('Unable to load dashboard data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [router]);

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        size={17}
        fill={index < Math.round(rating) ? '#F59E0B' : 'none'}
        color={index < Math.round(rating) ? '#F59E0B' : '#9CA3AF'}
      />
    ));
  };

  // Do not render empty dashboard for unauthenticated users
  if (!authenticated) {
    return (
      <main className="dashboard-page">
        <Navbar />
        <div
          className="dashboard-container container"
          style={{ padding: '80px 0', textAlign: 'center' }}
        >
          <p style={{ color: 'var(--muted)', fontSize: '15px' }}>
            Checking authentication and redirecting to login...
          </p>
        </div>
        <Footer />
      </main>
    );
  }

  return (
    <main className="dashboard-page">
      <Navbar />

      <div className="dashboard-container container">
        <header className="dash-header">
          <p className="dash-tag">MY ACCOUNT</p>
          <h1 className="dash-title">My QUBO Dashboard</h1>
          <p className="dash-subtitle">
            Manage your ads, inquiries, saved listings and reviews in one place.
          </p>
        </header>

        {error && (
          <div
            style={{
              padding: '12px 18px',
              borderRadius: '12px',
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#f87171',
              marginBottom: '20px',
              fontSize: '14px',
            }}
          >
            {error}
          </div>
        )}

        <DashboardProfile
          user={user}
          rating={statsData.averageRating}
          reviewCount={statsData.totalReviews}
          statsData={statsData}
        />

        <DashboardStats statsData={statsData} />

        {/* Customer Reviews Section */}
        <section className="dash-reviews-section">
          <div className="dash-reviews-header">
            <div>
              <h2>Customer Reviews</h2>
              <p>Reviews received from buyers and reviews given to sellers.</p>
            </div>

            {user?.id && (
              <Link
                href={`/seller/${user.id}`}
                className="dash-reviews-link"
              >
                View Public Profile
                <ArrowRight size={16} />
              </Link>
            )}
          </div>

          <div className="dash-reviews-summary">
            <div>
              <strong>{statsData.averageRating.toFixed(1)} / 5</strong>
              <div className="dash-review-stars">
                {renderStars(statsData.averageRating)}
              </div>
              <span>Average Seller Rating</span>
            </div>

            <div>
              <strong>{statsData.totalReviews}</strong>
              <span>Reviews Received</span>
            </div>

            <div>
              <strong>{reviewsGiven.length}</strong>
              <span>Reviews Given</span>
            </div>
          </div>

          {/* Review Tabs */}
          <div className="dash-reviews-tabs">
            <button
              type="button"
              className={`dash-review-tab ${activeReviewTab === 'received' ? 'active' : ''}`}
              onClick={() => setActiveReviewTab('received')}
            >
              Reviews Received ({reviewsReceived.length})
            </button>

            <button
              type="button"
              className={`dash-review-tab ${activeReviewTab === 'given' ? 'active' : ''}`}
              onClick={() => setActiveReviewTab('given')}
            >
              Reviews Given ({reviewsGiven.length})
            </button>
          </div>

          <div className="dash-reviews-list">
            {activeReviewTab === 'received' ? (
              reviewsReceived.length === 0 ? (
                <p className="dash-reviews-empty">
                  You haven't received any customer reviews yet.
                </p>
              ) : (
                reviewsReceived.map((review) => (
                  <article className="dash-review-card" key={review.id}>
                    <div className="dash-review-buyer">
                      <div className="dash-review-avatar">
                        <UserRound size={20} />
                      </div>

                      <div>
                        {review.buyer?.id ? (
                          <Link
                            href={`/seller/${review.buyer.id}`}
                            style={{
                              color: 'var(--text)',
                              textDecoration: 'none',
                              fontWeight: 700,
                              fontSize: '14px',
                            }}
                          >
                            {review.buyer.name || 'Customer'}
                          </Link>
                        ) : (
                          <strong>{review.buyer?.name || 'Customer'}</strong>
                        )}

                        <span>
                          {new Date(review.createdAt).toLocaleDateString(
                            'en-IN',
                            {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            }
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="dash-review-stars">
                      {renderStars(review.rating)}
                    </div>

                    {review.comment && <p>{review.comment}</p>}
                  </article>
                ))
              )
            ) : reviewsGiven.length === 0 ? (
              <p className="dash-reviews-empty">
                You haven't submitted any seller reviews yet.
              </p>
            ) : (
              reviewsGiven.map((review) => (
                <article className="dash-review-card" key={review.id}>
                  <div className="dash-review-buyer">
                    <div className="dash-review-avatar">
                      <UserRound size={20} />
                    </div>

                    <div>
                      {review.seller?.id ? (
                        <Link
                          href={`/seller/${review.seller.id}`}
                          style={{
                            color: 'var(--text)',
                            textDecoration: 'none',
                            fontWeight: 700,
                            fontSize: '14px',
                          }}
                        >
                          {review.seller.name || 'Seller'}
                        </Link>
                      ) : (
                        <strong>{review.seller?.name || 'Seller'}</strong>
                      )}

                      <span>
                        {new Date(review.createdAt).toLocaleDateString(
                          'en-IN',
                          {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          }
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="dash-review-stars">
                    {renderStars(review.rating)}
                  </div>

                  {review.comment && <p>{review.comment}</p>}
                </article>
              ))
            )}
          </div>
        </section>

        {/* Messages Card */}
        <Link href="/messages" className="dash-messages-card">
          <div className="dash-messages-icon">
            <MessageCircle size={23} />
          </div>

          <div className="dash-messages-content">
            <h2>Messages & Inquiries</h2>
            <p>Chat with buyers and sellers about products and offers.</p>
          </div>

          <span className="dash-messages-action">
            Open Messages
            <ArrowRight size={17} />
          </span>
        </Link>

        {/* Sell Banner */}
        <Link href="/sell" className="dash-sell-banner">
          <div>
            <h2 className="dash-sell-title">Want to sell something?</h2>
            <p className="dash-sell-desc">
              Create a new listing to reach thousands of buyers across Kerala.
            </p>
          </div>

          <span className="dash-sell-btn">
            <Plus size={18} />
            Post an Ad
          </span>
        </Link>

        <DashboardMenu user={user} />
      </div>

      <Footer />
    </main>
  );
}