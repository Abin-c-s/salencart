'use client';

import Link from 'next/link';

export default function AdminOverview({ stats, recentListings, recentReports, onGoTab }) {
  const cards = [
    { label: 'Total Users', value: stats.totalUsers || 0, note: `${stats.blockedUsers || 0} blocked` },
    { label: 'Active Ads', value: stats.activeListings || 0, note: `${stats.totalListings || 0} total ads` },
    { label: 'Sold Ads', value: stats.soldListings || 0, note: `${stats.featuredListings || 0} featured` },
    { label: 'Total Offers', value: stats.totalOffers || 0, note: 'Across marketplace' },
    { label: 'Open Reports', value: stats.openReports || 0, note: 'Needs review', warn: stats.openReports > 0 },
    { label: 'Support Inbox', value: stats.openContacts || 0, note: 'Open messages', warn: stats.openContacts > 0 },
  ];

  return (
    <div className="admin-section">
      <div className="admin-stats-grid">
        {cards.map((card) => (
          <div key={card.label} className={`admin-stat-card ${card.warn ? 'is-warn' : ''}`}>
            <span className="admin-stat-label">{card.label}</span>
            <strong className="admin-stat-value">{card.value}</strong>
            <span className="admin-stat-note">{card.note}</span>
          </div>
        ))}
      </div>

      <div className="admin-two-col">
        <div className="admin-panel-card">
          <div className="admin-card-head">
            <h3>Recent Listings</h3>
            <button type="button" className="admin-link-btn" onClick={() => onGoTab('listings')}>
              Manage all
            </button>
          </div>

          {recentListings.length === 0 ? (
            <p className="admin-empty">No listings posted yet.</p>
          ) : (
            <div className="admin-mini-list">
              {recentListings.map((item) => (
                <div key={item.id} className="admin-mini-row">
                  <div>
                    <Link href={`/listings/${item.id}`} className="admin-row-title">
                      {item.title}
                    </Link>
                    <p className="admin-row-sub">
                      {item.user?.name || 'User'} · {item.category?.name || 'General'} · {item.city || 'India'}
                    </p>
                  </div>
                  <div className="admin-mini-right">
                    <span className="admin-price">₹{Number(item.price || 0).toLocaleString('en-IN')}</span>
                    <span className={`admin-badge status-${String(item.status || '').toLowerCase()}`}>
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="admin-panel-card">
          <div className="admin-card-head">
            <h3>Recent Reports</h3>
            <button type="button" className="admin-link-btn" onClick={() => onGoTab('inbox')}>
              Open inbox
            </button>
          </div>

          {recentReports.length === 0 ? (
            <p className="admin-empty">No user reports right now.</p>
          ) : (
            <div className="admin-mini-list">
              {recentReports.map((report) => (
                <div key={report.id} className="admin-mini-row">
                  <div>
                    <p className="admin-row-title">{report.listing?.title || `Listing #${report.listingId}`}</p>
                    <p className="admin-row-sub">
                      {report.reason} · by {report.user?.name || report.user?.email || 'User'}
                    </p>
                  </div>
                  <span className={`admin-badge ticket-${String(report.status || '').toLowerCase()}`}>
                    {report.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
