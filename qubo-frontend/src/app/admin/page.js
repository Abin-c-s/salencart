'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Shield, RefreshCw } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AdminOverview from '@/components/admin/AdminOverview';
import AdminListings from '@/components/admin/AdminListings';
import AdminUsers from '@/components/admin/AdminUsers';
import AdminCategories from '@/components/admin/AdminCategories';
import AdminInbox from '@/components/admin/AdminInbox';
import API from '@/lib/api';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'listings', label: 'Listings' },
  { id: 'users', label: 'Users' },
  { id: 'categories', label: 'Categories' },
  { id: 'inbox', label: 'Reports & Inbox' },
];

function getAuthHeaders() {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export default function AdminPage() {
  const [authState, setAuthState] = useState('checking'); // checking | guest | forbidden | ready
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState('');
  const [notice, setNotice] = useState({ type: '', text: '' });

  const [stats, setStats] = useState({});
  const [recentListings, setRecentListings] = useState([]);
  const [recentReports, setRecentReports] = useState([]);
  const [listings, setListings] = useState([]);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [reports, setReports] = useState([]);
  const [contacts, setContacts] = useState([]);

  const [listingFilters, setListingFilters] = useState({ search: '', status: '', categoryId: '' });
  const [userFilters, setUserFilters] = useState({ search: '', role: '', blocked: '' });

  const showNotice = (type, text) => {
    setNotice({ type, text });
  };

  const loadOverview = useCallback(async () => {
    const res = await API.get('/api/admin/overview', { headers: getAuthHeaders() });
    setStats(res.data.stats || {});
    setRecentListings(res.data.recentListings || []);
    setRecentReports(res.data.recentReports || []);
  }, []);

  const loadCategories = useCallback(async () => {
    const res = await API.get('/api/admin/categories', { headers: getAuthHeaders() });
    setCategories(res.data.categories || []);
  }, []);

  const loadListings = useCallback(async (overrideFilters) => {
    const f = overrideFilters || listingFilters;
    const params = {};
    if (f.search.trim()) params.search = f.search.trim();
    if (f.status) params.status = f.status;
    if (f.categoryId) params.categoryId = f.categoryId;

    const res = await API.get('/api/admin/listings', {
      headers: getAuthHeaders(),
      params,
    });
    setListings(res.data.listings || []);
  }, [listingFilters]);

  const loadUsers = useCallback(async (overrideFilters) => {
    const f = overrideFilters || userFilters;
    const params = {};
    if (f.search.trim()) params.search = f.search.trim();
    if (f.role) params.role = f.role;
    if (f.blocked) params.blocked = f.blocked;

    const res = await API.get('/api/admin/users', {
      headers: getAuthHeaders(),
      params,
    });
    setUsers(res.data.users || []);
  }, [userFilters]);

  const loadInbox = useCallback(async () => {
    const headers = getAuthHeaders();
    const [repRes, conRes] = await Promise.all([
      API.get('/api/admin/reports', { headers }),
      API.get('/api/admin/contacts', { headers }),
    ]);
    setReports(repRes.data.reports || []);
    setContacts(conRes.data.contacts || []);
  }, []);

  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setAuthState('guest');
        return;
      }

      try {
        const res = await API.get('/api/users/profile', { headers: getAuthHeaders() });
        const profile = res.data?.user;
        if (profile) {
          localStorage.setItem('user', JSON.stringify(profile));
          setCurrentUser(profile);
        }

        if (!profile || profile.role !== 'ADMIN') {
          setAuthState('forbidden');
          return;
        }

        setAuthState('ready');
        setLoading(true);
        await Promise.all([loadOverview(), loadCategories()]);
      } catch (err) {
        if (err?.response?.status === 401) {
          setAuthState('guest');
        } else {
          setAuthState('forbidden');
        }
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [loadOverview, loadCategories]);

  const handleTabChange = async (tabId) => {
    setActiveTab(tabId);
    setNotice({ type: '', text: '' });
    setLoading(true);
    try {
      if (tabId === 'overview') await loadOverview();
      if (tabId === 'listings') {
        await Promise.all([loadListings(), loadCategories()]);
      }
      if (tabId === 'users') await loadUsers();
      if (tabId === 'categories') await loadCategories();
      if (tabId === 'inbox') await loadInbox();
    } catch (err) {
      showNotice('error', err?.response?.data?.message || 'Failed to load data.');
    } finally {
      setLoading(false);
    }
  };

  const handleListingFilterChange = (field, value, fetchNow = false) => {
    const next = { ...listingFilters, [field]: value };
    setListingFilters(next);
    if (fetchNow) loadListings(next).catch(() => {});
  };

  const handleUserFilterChange = (field, value, fetchNow = false) => {
    const next = { ...userFilters, [field]: value };
    setUserFilters(next);
    if (fetchNow) loadUsers(next).catch(() => {});
  };

  const handleToggleFeatured = async (id, isFeatured) => {
    setBusyId(`listing-${id}`);
    try {
      const res = await API.patch(
        `/api/admin/listings/${id}`,
        { isFeatured },
        { headers: getAuthHeaders() }
      );
      setListings((prev) => prev.map((item) => (item.id === id ? res.data.listing : item)));
      showNotice('success', isFeatured ? 'Listing marked as featured.' : 'Removed from featured.');
      loadOverview().catch(() => {});
    } catch (err) {
      showNotice('error', err?.response?.data?.message || 'Could not update listing.');
    } finally {
      setBusyId('');
    }
  };

  const handleListingStatus = async (id, status) => {
    setBusyId(`listing-${id}`);
    try {
      const res = await API.patch(
        `/api/admin/listings/${id}`,
        { status },
        { headers: getAuthHeaders() }
      );
      setListings((prev) => prev.map((item) => (item.id === id ? res.data.listing : item)));
      showNotice('success', `Listing status changed to ${status}.`);
      loadOverview().catch(() => {});
    } catch (err) {
      showNotice('error', err?.response?.data?.message || 'Could not change status.');
    } finally {
      setBusyId('');
    }
  };

  const handleDeleteListing = async (id, title) => {
    if (!window.confirm(`Permanently delete "${title}"?`)) return;
    setBusyId(`listing-${id}`);
    try {
      await API.delete(`/api/admin/listings/${id}`, { headers: getAuthHeaders() });
      setListings((prev) => prev.filter((item) => item.id !== id));
      showNotice('success', 'Listing deleted permanently.');
      loadOverview().catch(() => {});
    } catch (err) {
      showNotice('error', err?.response?.data?.message || 'Could not delete listing.');
    } finally {
      setBusyId('');
    }
  };

  const handleToggleBlock = async (id, isBlocked) => {
    setBusyId(`user-${id}`);
    try {
      const res = await API.patch(
        `/api/admin/users/${id}`,
        { isBlocked },
        { headers: getAuthHeaders() }
      );
      setUsers((prev) => prev.map((u) => (u.id === id ? res.data.user : u)));
      showNotice('success', isBlocked ? 'User account blocked.' : 'User account unblocked.');
      loadOverview().catch(() => {});
    } catch (err) {
      showNotice('error', err?.response?.data?.message || 'Could not update user.');
    } finally {
      setBusyId('');
    }
  };

  const handleToggleRole = async (id, role) => {
    setBusyId(`user-${id}`);
    try {
      const res = await API.patch(
        `/api/admin/users/${id}`,
        { role },
        { headers: getAuthHeaders() }
      );
      setUsers((prev) => prev.map((u) => (u.id === id ? res.data.user : u)));
      showNotice('success', `User role updated to ${role}.`);
    } catch (err) {
      showNotice('error', err?.response?.data?.message || 'Could not change role.');
    } finally {
      setBusyId('');
    }
  };

  const handleCreateCategory = async (payload) => {
    setBusyId('create-cat');
    try {
      const res = await API.post('/api/admin/categories', payload, { headers: getAuthHeaders() });
      setCategories((prev) =>
        [...prev, res.data.category].sort((a, b) => a.name.localeCompare(b.name))
      );
      showNotice('success', `Category "${res.data.category.name}" created.`);
      return true;
    } catch (err) {
      showNotice('error', err?.response?.data?.message || 'Could not create category.');
      return false;
    } finally {
      setBusyId('');
    }
  };

  const handleToggleCategory = async (id, isActive) => {
    setBusyId(`cat-${id}`);
    try {
      const res = await API.patch(
        `/api/admin/categories/${id}`,
        { isActive },
        { headers: getAuthHeaders() }
      );
      setCategories((prev) => prev.map((c) => (c.id === id ? res.data.category : c)));
      showNotice('success', isActive ? 'Category activated.' : 'Category hidden.');
    } catch (err) {
      showNotice('error', err?.response?.data?.message || 'Could not update category.');
    } finally {
      setBusyId('');
    }
  };

  const handleUpdateReport = async (id, status) => {
    setBusyId(`report-${id}`);
    try {
      const res = await API.patch(
        `/api/admin/reports/${id}`,
        { status },
        { headers: getAuthHeaders() }
      );
      setReports((prev) => prev.map((r) => (r.id === id ? res.data.report : r)));
      showNotice('success', `Report marked ${status.toLowerCase()}.`);
      loadOverview().catch(() => {});
    } catch (err) {
      showNotice('error', err?.response?.data?.message || 'Could not update report.');
    } finally {
      setBusyId('');
    }
  };

  const handleDeactivateReportedAd = async (listingId, reportId) => {
    setBusyId(`report-${reportId}`);
    try {
      await API.patch(
        `/api/admin/listings/${listingId}`,
        { status: 'INACTIVE' },
        { headers: getAuthHeaders() }
      );
      const repRes = await API.patch(
        `/api/admin/reports/${reportId}`,
        { status: 'RESOLVED' },
        { headers: getAuthHeaders() }
      );
      setReports((prev) => prev.map((r) => (r.id === reportId ? repRes.data.report : r)));
      showNotice('success', 'Ad hidden and report resolved.');
      loadOverview().catch(() => {});
    } catch (err) {
      showNotice('error', err?.response?.data?.message || 'Failed to deactivate reported ad.');
    } finally {
      setBusyId('');
    }
  };

  const handleUpdateContact = async (id, status) => {
    setBusyId(`contact-${id}`);
    try {
      const res = await API.patch(
        `/api/admin/contacts/${id}`,
        { status },
        { headers: getAuthHeaders() }
      );
      setContacts((prev) => prev.map((c) => (c.id === id ? res.data.contact : c)));
      showNotice('success', `Support message marked ${status.toLowerCase()}.`);
      loadOverview().catch(() => {});
    } catch (err) {
      showNotice('error', err?.response?.data?.message || 'Could not update message.');
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="page-shell">
      <Navbar />

      <main className="admin-page">
        <div className="admin-container">
          {authState === 'checking' && (
            <div className="admin-gate-card">
              <p>Checking admin session...</p>
            </div>
          )}

          {authState === 'guest' && (
            <div className="admin-gate-card">
              <Shield size={32} />
              <h1>Admin Sign In Required</h1>
              <p>Sign in with your administrator account to manage listings, users, and reports.</p>
              <Link href="/login?returnTo=/admin" className="btn-primary">
                Go to Login
              </Link>
            </div>
          )}

          {authState === 'forbidden' && (
            <div className="admin-gate-card">
              <Shield size={32} />
              <h1>Admin Access Required</h1>
              <p>
                Signed in as <strong>{currentUser?.email || 'user'}</strong>. This area is restricted to
                marketplace administrators.
              </p>
              <Link href="/dashboard" className="btn-secondary">
                Back to My Dashboard
              </Link>
            </div>
          )}

          {authState === 'ready' && (
            <>
              <div className="admin-header">
                <div>
                  <span className="admin-eyebrow">Salencart Control Center</span>
                  <h1>Marketplace Admin Panel</h1>
                  <p>Manage active ads, categories, user accounts, and moderation reports.</p>
                </div>
                <button
                  type="button"
                  className="btn-secondary admin-refresh-btn"
                  onClick={() => handleTabChange(activeTab)}
                >
                  <RefreshCw size={15} />
                  Refresh
                </button>
              </div>

              <div className="admin-tabs">
                {TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className={`admin-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                    onClick={() => handleTabChange(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {notice.text && (
                <div className={`admin-notice ${notice.type === 'error' ? 'is-error' : 'is-success'}`}>
                  <span>{notice.text}</span>
                  <button type="button" onClick={() => setNotice({ type: '', text: '' })}>
                    Dismiss
                  </button>
                </div>
              )}

              {loading ? (
                <div className="admin-loading-card">Loading {activeTab}...</div>
              ) : (
                <>
                  {activeTab === 'overview' && (
                    <AdminOverview
                      stats={stats}
                      recentListings={recentListings}
                      recentReports={recentReports}
                      onGoTab={handleTabChange}
                    />
                  )}

                  {activeTab === 'listings' && (
                    <AdminListings
                      listings={listings}
                      categories={categories}
                      filters={listingFilters}
                      onFilterChange={handleListingFilterChange}
                      onSearchSubmit={(e) => {
                        e.preventDefault();
                        loadListings();
                      }}
                      onToggleFeatured={handleToggleFeatured}
                      onStatusChange={handleListingStatus}
                      onDelete={handleDeleteListing}
                      busyId={busyId}
                    />
                  )}

                  {activeTab === 'users' && (
                    <AdminUsers
                      users={users}
                      currentUserId={currentUser?.id}
                      filters={userFilters}
                      onFilterChange={handleUserFilterChange}
                      onSearchSubmit={(e) => {
                        e.preventDefault();
                        loadUsers();
                      }}
                      onToggleBlock={handleToggleBlock}
                      onToggleRole={handleToggleRole}
                      busyId={busyId}
                    />
                  )}

                  {activeTab === 'categories' && (
                    <AdminCategories
                      categories={categories}
                      onCreate={handleCreateCategory}
                      onToggleActive={handleToggleCategory}
                      busyId={busyId}
                    />
                  )}

                  {activeTab === 'inbox' && (
                    <AdminInbox
                      reports={reports}
                      contacts={contacts}
                      onUpdateReport={handleUpdateReport}
                      onUpdateContact={handleUpdateContact}
                      onDeactivateAd={handleDeactivateReportedAd}
                      busyId={busyId}
                    />
                  )}
                </>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
