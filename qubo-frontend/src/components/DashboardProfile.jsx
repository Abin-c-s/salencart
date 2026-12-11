'use client';

import Link from 'next/link';
import { UserRound, MapPin, Star } from 'lucide-react';

export default function DashboardProfile({ user, rating, reviewCount, statsData }) {
  const displayName = user?.name || 'QUBO User';

  const avgRating = Number(
    rating !== undefined
      ? rating
      : (statsData?.averageRating ?? user?.averageRating ?? 0)
  );

  const totalReviews = Number(
    reviewCount !== undefined
      ? reviewCount
      : (statsData?.totalReviews ?? user?.totalReviews ?? 0)
  );

  const hasReviews = avgRating > 0 || totalReviews > 0;

  const location =
    [user?.locality, user?.city, user?.state].filter(Boolean).join(', ') ||
    user?.city ||
    'India';

  return (
    <section className="dash-profile-card">
      <div className="dash-profile-info">
        <div className="dash-avatar">
          <UserRound size={30} />
        </div>

        <div>
          <h2 className="dash-user-name">{displayName}</h2>

          <div
            className="dash-subtitle"
            style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '6px',
              fontSize: '13px',
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                color: 'var(--violet)',
                fontWeight: 700,
                fontSize: '12px',
              }}
            >
              <UserRound size={13} />
              QUBO Member
            </span>

            {user?.email && (
              <>
                <span>•</span>
                <span style={{ color: 'var(--muted)' }}>{user.email}</span>
              </>
            )}
          </div>

          {/* Seller rating and review count linking to public profile */}
          {user?.id && (
            <div style={{ marginTop: '6px' }}>
              <Link
                href={`/seller/${user.id}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  textDecoration: 'none',
                  fontSize: '12px',
                }}
                title="View Public Profile"
              >
                {hasReviews ? (
                  <>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        background: 'rgba(245, 158, 11, 0.12)',
                        border: '1px solid rgba(245, 158, 11, 0.3)',
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-pill)',
                        color: '#F59E0B',
                        fontWeight: 700,
                      }}
                    >
                      <Star size={13} fill="#F59E0B" color="#F59E0B" />
                      {avgRating.toFixed(1)}
                    </span>
                    <span style={{ color: 'var(--muted)' }}>
                      ({totalReviews} {totalReviews === 1 ? 'review' : 'reviews'})
                    </span>
                    <span style={{ color: 'var(--violet)', fontWeight: 600 }}>
                      • Public Profile
                    </span>
                  </>
                ) : (
                  <span style={{ color: 'var(--violet)', fontWeight: 600 }}>
                    View Public Profile
                  </span>
                )}
              </Link>
            </div>
          )}

          <p className="dash-user-loc" style={{ marginTop: '4px' }}>
            <MapPin size={13} />
            <span>{location}</span>
          </p>
        </div>
      </div>

      <Link href="/profile" className="dash-edit-btn">
        Edit Profile
      </Link>
    </section>
  );
}
