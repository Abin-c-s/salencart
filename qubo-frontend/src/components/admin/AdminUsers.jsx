'use client';

import { Search } from 'lucide-react';

export default function AdminUsers({
  users,
  currentUserId,
  filters,
  onFilterChange,
  onSearchSubmit,
  onToggleBlock,
  onToggleRole,
  busyId,
}) {
  return (
    <div className="admin-section">
      <form className="admin-toolbar" onSubmit={onSearchSubmit}>
        <div className="admin-search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search name, email, or city..."
            value={filters.search}
            onChange={(e) => onFilterChange('search', e.target.value)}
          />
        </div>

        <select
          value={filters.role}
          onChange={(e) => onFilterChange('role', e.target.value, true)}
        >
          <option value="">All Roles</option>
          <option value="USER">Users</option>
          <option value="ADMIN">Admins</option>
        </select>

        <select
          value={filters.blocked}
          onChange={(e) => onFilterChange('blocked', e.target.value, true)}
        >
          <option value="">All Accounts</option>
          <option value="false">Active Only</option>
          <option value="true">Blocked Only</option>
        </select>

        <button type="submit" className="btn-secondary">
          Search
        </button>
      </form>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Location</th>
              <th>Ads</th>
              <th>Reports</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan={7} className="admin-empty-cell">
                  No users found.
                </td>
              </tr>
            ) : (
              users.map((u) => {
                const isSelf = Number(u.id) === Number(currentUserId);
                const disabled = busyId === `user-${u.id}` || isSelf;
                return (
                  <tr key={u.id}>
                    <td>
                      <p className="admin-row-title">
                        {u.name} {isSelf ? '(You)' : ''}
                      </p>
                      <p className="admin-row-sub">{u.email}</p>
                    </td>
                    <td>{u.location || u.phone || '—'}</td>
                    <td>{u._count?.listings ?? 0}</td>
                    <td>{u._count?.reports ?? 0}</td>
                    <td>
                      <span className={`admin-badge role-${String(u.role || 'user').toLowerCase()}`}>
                        {u.role || 'USER'}
                      </span>
                    </td>
                    <td>
                      <span className={`admin-badge ${u.isBlocked ? 'status-inactive' : 'status-active'}`}>
                        {u.isBlocked ? 'Blocked' : 'Active'}
                      </span>
                    </td>
                    <td>
                      <div className="admin-actions-row">
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => onToggleRole(u.id, u.role === 'ADMIN' ? 'USER' : 'ADMIN')}
                          className="admin-pill-btn"
                        >
                          {u.role === 'ADMIN' ? 'Set User' : 'Make Admin'}
                        </button>
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => onToggleBlock(u.id, !u.isBlocked)}
                          className={u.isBlocked ? 'admin-pill-btn' : 'admin-danger-btn'}
                        >
                          {u.isBlocked ? 'Unblock' : 'Block'}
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
    </div>
  );
}
