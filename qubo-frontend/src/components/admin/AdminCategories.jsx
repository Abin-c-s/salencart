'use client';

import { useState } from 'react';

export default function AdminCategories({ categories, onCreate, onToggleActive, busyId }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const ok = await onCreate({ name: name.trim(), description: description.trim() });
    if (ok) {
      setName('');
      setDescription('');
    }
  };

  return (
    <div className="admin-section">
      <form className="admin-panel-card admin-category-form" onSubmit={handleSubmit}>
        <h3>Add Category</h3>
        <div className="admin-form-row">
          <input
            type="text"
            placeholder="Category name (e.g. Musical Instruments)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Short description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <button type="submit" className="btn-primary" disabled={busyId === 'create-cat'}>
            {busyId === 'create-cat' ? 'Adding...' : 'Add Category'}
          </button>
        </div>
      </form>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Slug</th>
              <th>Listings</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {categories.length === 0 ? (
              <tr>
                <td colSpan={5} className="admin-empty-cell">
                  No categories found.
                </td>
              </tr>
            ) : (
              categories.map((cat) => (
                <tr key={cat.id}>
                  <td>
                    <p className="admin-row-title">{cat.name}</p>
                    {cat.description && <p className="admin-row-sub">{cat.description}</p>}
                  </td>
                  <td><code>{cat.slug}</code></td>
                  <td>{cat._count?.listings ?? 0}</td>
                  <td>
                    <span className={`admin-badge ${cat.isActive ? 'status-active' : 'status-inactive'}`}>
                      {cat.isActive ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      disabled={busyId === `cat-${cat.id}`}
                      onClick={() => onToggleActive(cat.id, !cat.isActive)}
                      className="admin-pill-btn"
                    >
                      {cat.isActive ? 'Hide' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
