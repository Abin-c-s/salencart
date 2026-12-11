/* eslint-disable @next/next/no-img-element */
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MapPin, Clock3, Heart } from 'lucide-react';
import ListingArt from './listingArt';
import API from '@/lib/api';

export default function ListingCard({
  listing,
  isWishlisted: propWishlisted,
  onToggleWishlist,
}) {
  const router = useRouter();
  const [localWishlisted, setLocalWishlisted] = useState(Boolean(propWishlisted));
  const [toggling, setToggling] = useState(false);

  const wishlisted =
    propWishlisted !== undefined ? Boolean(propWishlisted) : localWishlisted;

  const image = Array.isArray(listing.images) ? listing.images[0] : null;

  const location = [listing.locality, listing.city, listing.state]
    .filter(Boolean)
    .join(', ');

  const isClosed =
    listing.isSold || listing.hasAcceptedOffer || listing.status === 'SOLD';

  const getSpecsSummary = () => {
    const s = listing.specs;
    if (!s || typeof s !== 'object') return '';
    if (s.year || s.kmDriven || s.fuel) {
      return [
        s.year,
        s.kmDriven ? `${Number(String(s.kmDriven).replace(/[^0-9]/g, '') || 0).toLocaleString('en-IN')} km` : '',
        s.fuel,
      ].filter(Boolean).join(' • ');
    }
    if (s.bhk || s.bathrooms || s.area) {
      return [
        s.bhk,
        s.bathrooms,
        s.area ? `${String(s.area).replace(/[^0-9]/g, '')} sqft` : '',
      ].filter(Boolean).join(' • ');
    }
    if (s.brand || s.storage) {
      return [s.brand, s.storage].filter(Boolean).join(' • ');
    }
    return '';
  };

  const specsSummary = getSpecsSummary();

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(Number(price));
  };

  const formatTime = (date) => {
    if (!date) return '';

    const diff = Math.floor((Date.now() - new Date(date).getTime()) / 60000);

    if (diff < 1) return 'Just now';
    if (diff < 60) return `${diff} minutes ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)} hours ago`;

    const days = Math.floor(diff / 1440);
    return `${days} days ago`;
  };

  const handleHeartClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    const token = localStorage.getItem('token');
    if (!token) {
      router.push(`/login?returnTo=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    if (onToggleWishlist) {
      onToggleWishlist(listing.id, wishlisted);
      return;
    }

    if (toggling) return;

    try {
      setToggling(true);
      if (wishlisted) {
        await API.delete(`/api/wishlist/${listing.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setLocalWishlisted(false);
      } else {
        await API.post(
          `/api/wishlist/${listing.id}`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setLocalWishlisted(true);
      }
    } catch (error) {
      console.error('Wishlist toggle error:', error);
    } finally {
      setToggling(false);
    }
  };

  return (
    <Link href={`/listing/${listing.id}`} className='card listing-card'>
      <div className='listing-image-box'>
        {image ? (
          <img
            src={image}
            alt={listing.title}
            className='listing-img'
            loading='lazy'
          />
        ) : (
          <ListingArt type={listing.category?.slug || 'electronics'} />
        )}

        <span
          className='condition-pill'
          style={
            isClosed
              ? { background: '#dc2626', color: '#ffffff', fontWeight: 700 }
              : {}
          }
        >
          {isClosed ? 'SOLD' : listing.condition || 'Used'}
        </span>

        {listing.isFeatured && !isClosed && (
          <span className='featured-pill'>FEATURED</span>
        )}

        <button
          type='button'
          className={`card-wishlist-btn ${wishlisted ? 'active' : ''}`}
          onClick={handleHeartClick}
          disabled={toggling}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          title={wishlisted ? 'Remove from wishlist' : 'Save ad'}
        >
          <Heart size={16} fill={wishlisted ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className='listing-info'>
        <div className='card-price-row'>
          <p className='gradient-price price-tag'>{formatPrice(listing.price)}</p>
          {listing.proximityRank === 0 && !isClosed ? (
            <span className='nearby-mini'>Near You</span>
          ) : (
            listing.isNegotiable && !isClosed && (
              <span className='negotiable-mini'>Negotiable</span>
            )
          )}
        </div>

        <h3 className='listing-title'>{listing.title}</h3>
        {specsSummary && <p className='card-specs-line'>{specsSummary}</p>}

        <div className='listing-footer'>
          <span className='footer-item'>
            <MapPin size={13} className='loc-icon' />
            <span className='footer-text'>{location || 'India'}</span>
          </span>

          <span className='footer-item'>
            <Clock3 size={13} />
            <span className='footer-text'>{formatTime(listing.createdAt)}</span>
          </span>
        </div>
      </div>
    </Link>
  );
}
