'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function AdminInbox({
  reports,
  contacts,
  onUpdateReport,
  onUpdateContact,
  onDeactivateAd,
  busyId,
}) {
  const [view, setView] = useState('reports');

  return (
    <div className="admin-section">
      <div className="admin-subtabs">
        <button
          type="button"
          className={`admin-subtab-btn ${view === 'reports' ? 'active' : ''}`}
          onClick={() => setView('reports')}
        >
          Ad Reports ({reports.filter((r) => r.status === 'OPEN').length} open)
        </button>
        <button
          type="button"
          className={`admin-subtab-btn ${view === 'contacts' ? 'active' : ''}`}
          onClick={() => setView('contacts')}
        >
          Support Messages ({contacts.filter((c) => c.status === 'OPEN').length} open)
        </button>
      </div>

      {view === 'reports' ? (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Listing</th>
                <th>Reporter</th>
                <th>Reason & Details</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.length === 0 ? (
                <tr>
                  <td colSpan={5} className="admin-empty-cell">
                    No ad reports submitted yet.
                  </td>
                </tr>
              ) : (
                reports.map((report) => {
                  const busy = busyId === `report-${report.id}`;
                  return (
                    <tr key={report.id}>
                      <td>
                        {report.listing ? (
                          <div>
                            <Link href={`/listings/${report.listing.id}`} className="admin-row-title">
                              {report.listing.title}
                            </Link>
                            <p className="admin-row-sub">
                              Ad status: {report.listing.status}
                            </p>
                          </div>
                        ) : (
                          <span>Listing #{report.listingId}</span>
                        )}
                      </td>
                      <td>
                        <p className="admin-row-title">{report.user?.name || 'User'}</p>
                        <p className="admin-row-sub">{report.user?.email || ''}</p>
                      </td>
                      <td>
                        <p className="admin-row-title">{report.reason}</p>
                        {report.details && <p className="admin-row-sub">{report.details}</p>}
                      </td>
                      <td>
                        <span className={`admin-badge ticket-${String(report.status || '').toLowerCase()}`}>
                          {report.status}
                        </span>
                      </td>
                      <td>
                        <div className="admin-actions-row">
                          {report.listing && report.listing.status === 'ACTIVE' && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => onDeactivateAd(report.listing.id, report.id)}
                              className="admin-danger-btn"
                            >
                              Hide Ad
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              onUpdateReport(report.id, report.status === 'OPEN' ? 'RESOLVED' : 'OPEN')
                            }
                            className="admin-pill-btn"
                          >
                            {report.status === 'OPEN' ? 'Resolve' : 'Reopen'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>From</th>
                <th>Subject & Message</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {contacts.length === 0 ? (
                <tr>
                  <td colSpan={4} className="admin-empty-cell">
                    No support messages yet.
                  </td>
                </tr>
              ) : (
                contacts.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <p className="admin-row-title">{item.name}</p>
                      <p className="admin-row-sub">{item.email}</p>
                    </td>
                    <td>
                      <p className="admin-row-title">{item.subject}</p>
                      <p className="admin-row-sub">{item.message}</p>
                    </td>
                    <td>
                      <span className={`admin-badge ticket-${String(item.status || '').toLowerCase()}`}>
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        disabled={busyId === `contact-${item.id}`}
                        onClick={() =>
                          onUpdateContact(item.id, item.status === 'OPEN' ? 'RESOLVED' : 'OPEN')
                        }
                        className="admin-pill-btn"
                      >
                        {item.status === 'OPEN' ? 'Mark Resolved' : 'Reopen'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
