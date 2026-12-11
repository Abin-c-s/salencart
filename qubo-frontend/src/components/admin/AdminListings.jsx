'use client';

import Link from 'next/link';
import { Star, Trash2, Search } from 'lucide-react';

function getFirstImage(images) {
  if (!Array.isArray(images) || images.length === 0) return null;
  const first = images[0];
  if (typeof first === 'string') return first;
  if (first && typeof first === 'object' && first.url) return first.url;
  return null;
}

export default function AdminListings({
  listings,
  categories,
  filters,
  onFilterChange,
  onSearchSubmit,
  onToggleFeatured,
  onStatusChange,
  onDelete,
  busyId,
}) {
  return (
    <div className="admin-section">
      <form className="admin-toolbar" onSubmit={onSearchSubmit}>
        <div className="admin-search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search ad title, city, or seller..."
            value={filters.search}
            onChange={(e) => onFilterChange('search', e.target.value)}
          />
        </div>

        <select
          value={filters.status}
          onChange={(e) => onFilterChange('status', e.target.value, true)}
        >
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="SOLD">Sold</option>
          <option value="INACTIVE">Inactive</option>
          <option value="EXPIRED">Expired</option>
        </select>

        <select
          value={filters.categoryId}
          onChange={(e) => onFilterChange('categoryId', e.target.value, true)}
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <button type="submit" className="btn-secondary">
          Search
        </button>
      </form>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Ad</th>
              <th>Seller</th>
              <th>Category</th>
              <th>Price</th>
              <th>Status</th>
              <th>Featured</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {listings.length === 0 ? (
              <tr>
                <td colSpan={7} className="admin-empty-cell">
                  No matching listings found.
                </td>
              </tr>
            ) : (
              listings.map((item) => {
                const thumb = getFirstImage(item.images);
                const disabled = busyId === `listing-${item.id}`;
                return (
                  <tr key={item.id}>
                    <td>
                      <div className="admin-ad-cell">
                        {thumb ? (
                          <img src={thumb} alt={item.title} className="admin-thumb" />
                        ) : (
                          <div className="admin-thumb admin-thumb-empty">Ad</div>
                        )}
                        <div>
                          <Link href={`/listings/${item.id}`} className="admin-row-title">
                            {item.title}
                          </Link>
                          <p className="admin-row-sub">
                            {item.city || 'Unknown'} · {item.views || 0} views
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <p className="admin-row-title">{item.user?.name || 'User'}</p>
                      <p className="admin-row-sub">{item.user?.email || ''}</p>
                    </td>
                    <td>{item.category?.name || 'General'}</td>
                    <td className="admin-price">₹{Number(item.price || 0).toLocaleString('en-IN')}</td>
                    <td>
                      <select
                        className={`admin-inline-select status-${String(item.status || '').toLowerCase()}`}
                        value={item.status}
                        disabled={disabled}
                        onChange={(e) => onStatusChange(item.id, e.target.value)}
                      >
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="SOLD">SOLD</option>
                        <option value="INACTIVE">INACTIVE</option>
                        <option value="EXPIRED">EXPIRED</option>
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => onToggleFeatured(item.id, !item.isFeatured)}
                        className={`admin-pill-btn ${item.isFeatured ? 'is-featured' : ''}`}
                      >
                        <Star size={14} />
                        {item.isFeatured ? 'Featured' : 'Standard'}
                      </button>
                    </td>
                    <td>
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => onDelete(item.id, item.title)}
                        className="admin-danger-btn"
                        title="Delete listing"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
