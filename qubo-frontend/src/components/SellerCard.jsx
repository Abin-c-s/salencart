
'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  UserRound,
  MapPin,
  MessageCircle,
  Phone,
  CheckCircle2,
} from 'lucide-react';

export default function SellerCard({ listing }) {
  const [showContact, setShowContact] = useState(false);

  if (!listing) return null;

  const seller = listing.seller || {
    name: 'Verified Seller',
    location: listing.location,
    phone: listing.user?.phone || '',
  };

  const sellerId =
    seller.id || listing.user?.id || listing.userId;

  return (
    <div className='seller-card'>
      <h2
        className='detail-section-title'
        style={{ marginBottom: '16px' }}
      >
        Seller Information
      </h2>

      <div className='seller-header'>
        {sellerId ? (
          <Link
            href={`/seller/${sellerId}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              color: 'inherit',
              textDecoration: 'none',
            }}
          >
            <div className='seller-avatar' style={{ overflow: 'hidden' }}>
              {seller.avatar ? (
                <img
                  src={seller.avatar}
                  alt={seller.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <UserRound size={26} />
              )}
            </div>

            <div>
              <h3 className='seller-name'>{seller.name}</h3>
              <p className='seller-location'>
                <MapPin size={14} className='detail-meta-icon' />
                <span>{seller.location}</span>
              </p>
            </div>
          </Link>
        ) : (
          <>
            <div className='seller-avatar' style={{ overflow: 'hidden' }}>
              {seller.avatar ? (
                <img
                  src={seller.avatar}
                  alt={seller.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <UserRound size={26} />
              )}
            </div>
            <div>
              <h3 className='seller-name'>{seller.name}</h3>
              <p className='seller-location'>
                <MapPin size={14} className='detail-meta-icon' />
                <span>{seller.location}</span>
              </p>
            </div>
          </>
        )}
      </div>

      <div
        className='safety-box'
        style={{ marginTop: '0', marginBottom: '16px' }}
      >
        <CheckCircle2 size={16} className='safety-icon' />
        <span>Verified member • Quick replies</span>
      </div>

      {showContact ? (
        <div
          style={{
            padding: '14px',
            borderRadius: '16px',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            textAlign: 'center',
          }}
        >
          <p
            style={{
              fontSize: '12px',
              color: 'var(--muted)',
              marginBottom: '4px',
            }}
          >
            Phone / WhatsApp
          </p>

          {seller.phone ? (
            <a
              href={`tel:${seller.phone}`}
              style={{
                fontSize: '18px',
                fontWeight: '800',
                color: 'var(--mint)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Phone size={16} />
              <span>{seller.phone}</span>
            </a>
          ) : (
            <p style={{ color: 'var(--muted)', fontSize: '14px' }}>
              Phone number not available.
            </p>
          )}
        </div>
      ) : (
        <button
          type='button'
          onClick={() => setShowContact(true)}
          className='btn-primary btn-contact'
        >
          <Phone size={18} />
          <span>Show Phone Number</span>
        </button>
      )}
    </div>
  );
}
