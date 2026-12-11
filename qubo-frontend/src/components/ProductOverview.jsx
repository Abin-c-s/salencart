'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Clock, Tag, Eye, Share2, Flag, Check } from 'lucide-react';
import API from '@/lib/api';

const reportReasons = [
  'Spam or misleading ad',
  'Fraud or suspected scam',
  'Product already sold',
  'Wrong category or price',
  'Prohibited or offensive item',
];

export default function ProductOverview({ listing }) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [reason, setReason] = useState(reportReasons[0]);
  const [details, setDetails] = useState('');
  const [reporting, setReporting] = useState(false);
  const [reportFeedback, setReportFeedback] = useState('');

  if (!listing) return null;

  const isClosed = listing.isSold || listing.hasAcceptedOffer || listing.status === 'SOLD';

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: listing.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // User dismissed share sheet
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) {
      router.push(`/login?returnTo=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    try {
      setReporting(true);
      setReportFeedback('');
      const res = await API.post(
        `/api/listings/${listing.id}/report`,
        { reason, details },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data?.success) {
        setReportFeedback(res.data.message);
        setDetails('');
        setTimeout(() => setShowReport(false), 1500);
      }
    } catch (err) {
      setReportFeedback(err.response?.data?.message || 'Unable to submit report.');
    } finally {
      setReporting(false);
    }
  };

  return (
    <div className='detail-card'>
      <div className='detail-badges'>
        <span className='badge-condition'>{listing.condition || 'Used'}</span>
        <span className='badge-category'>{listing.category}</span>
        {listing.isNegotiable !== false && !isClosed && (
          <span className='badge-negotiable'>Negotiable</span>
        )}
        {isClosed && (
          <span
            className='badge-condition'
            style={{
              background: '#dc2626',
              color: '#ffffff',
              fontWeight: 700,
              letterSpacing: '0.5px',
            }}
          >
            {listing.status === 'SOLD' ? 'SOLD' : 'OFFER ACCEPTED'}
          </span>
        )}
      </div>

      <h1 className='detail-title'>{listing.title}</h1>
      <p className='gradient-price price-tag detail-price'>{listing.price}</p>

      <div className='detail-meta-list'>
        <span className='detail-meta-item'>
          <MapPin size={16} className='detail-meta-icon' />
          <span>{listing.location}</span>
        </span>
        <span className='detail-meta-item'>
          <Clock size={16} />
          <span>{listing.time || 'Recently posted'}</span>
        </span>
        <span className='detail-meta-item'>
          <Tag size={16} />
          <span style={{ textTransform: 'capitalize' }}>{listing.category}</span>
        </span>
        <span className='detail-meta-item'>
          <Eye size={16} />
          <span>{listing.views || 1} views</span>
        </span>
      </div>

      <div className='detail-actions-row'>
        <button type='button' className='detail-action-pill' onClick={handleShare}>
          {copied ? <Check size={14} /> : <Share2 size={14} />}
          <span>{copied ? 'Link Copied!' : 'Share Ad'}</span>
        </button>

        <button
          type='button'
          className='detail-action-pill danger'
          onClick={() => setShowReport(!showReport)}
        >
          <Flag size={14} />
          <span>Report Ad</span>
        </button>
      </div>

      {showReport && (
        <form onSubmit={handleReportSubmit} className='report-inline-box'>
          <label className='form-label' style={{ fontSize: '12px' }}>
            Why are you reporting this ad?
          </label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className='form-select'
            style={{ marginBottom: '10px' }}
          >
            {reportReasons.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <textarea
            placeholder='Additional details (optional)'
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            rows={2}
            className='form-textarea'
            style={{ marginBottom: '10px' }}
          />

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button type='submit' className='btn-primary' disabled={reporting} style={{ padding: '8px 16px', fontSize: '13px' }}>
              {reporting ? 'Submitting...' : 'Submit Report'}
            </button>
            <button
              type='button'
              className='btn-secondary'
              style={{ padding: '8px 14px', fontSize: '13px' }}
              onClick={() => setShowReport(false)}
            >
              Cancel
            </button>
          </div>

          {reportFeedback && (
            <p style={{ marginTop: '8px', fontSize: '13px', color: 'var(--mint)' }}>
              {reportFeedback}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
