
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import {
  X,
  Sun,
  Moon,
  Plus,
  MapPin,
  Search,
  Heart,
  MessageCircle,
  User,
  Package,
  Settings,
  Clock,
  ChevronDown,
  Bell,
  Navigation,
  Compass,
  LayoutGrid,
  Menu,
  Shield,
} from 'lucide-react';

import API from '@/lib/api';
import socket from '@/lib/socket';
import { locations } from '@/lib/data';

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Explore', href: '/explore' },
  { label: 'Categories', href: '/#category-heading' },
];

export default function Navbar({ initialCategories = [] }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLight, setIsLight] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLocationOpen, setIsLocationOpen] = useState(false);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [categories, setCategories] = useState(initialCategories);
  const [selectedLocation, setSelectedLocation] = useState('All Locations');
  const [locationQuery, setLocationQuery] = useState('');
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [user, setUser] = useState(null);
  const [search, setSearch] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const router = useRouter();

  // Load user, location, categories and theme
  useEffect(() => {
    const savedUser = localStorage.getItem('user');

    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem('user');
      }
    }

    const savedLoc = localStorage.getItem('qubo-location');
    if (savedLoc) {
      setSelectedLocation(savedLoc);
    }

    if (initialCategories.length === 0) {
      API.get('/api/categories')
        .then((res) => {
          if (res.data?.success) {
            setCategories(res.data.categories || []);
          }
        })
        .catch(() => {});
    }

    setIsLight(
      document.documentElement.getAttribute('data-theme') === 'light'
    );
  }, []);

  // Live search autocomplete suggestions
  useEffect(() => {
    const trimmed = search.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(() => {
      API.get('/api/listings', { params: { search: trimmed, limit: 5 } })
        .then((res) => {
          if (res.data?.success) {
            setSuggestions(res.data.listings || []);
          }
        })
        .catch(() => {});
    }, 250);

    return () => clearTimeout(timer);
  }, [search]);

  // Fetch all notifications
  const fetchNotifications = async () => {
    const token = localStorage.getItem('token');

    if (!token) return;

    try {
      setNotificationLoading(true);

      const [notificationResponse, countResponse] = await Promise.all([
        API.get('/api/notifications', {
          headers: { Authorization: `Bearer ${token}` },
        }),

        API.get('/api/notifications/unread-count', {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      setNotifications(
        notificationResponse.data.notifications || []
      );

      setUnreadCount(
        countResponse.data.unreadCount || 0
      );
    } catch (error) {
      console.error('Notification fetch error:', error);
    } finally {
      setNotificationLoading(false);
    }
  };

  // Fetch latest unread count
  const fetchUnreadCount = async () => {
    const token = localStorage.getItem('token');

    if (!token) return;

    try {
      const response = await API.get(
        '/api/notifications/unread-count',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setUnreadCount(response.data.unreadCount || 0);
    } catch (error) {
      console.error('Unread count error:', error);
    }
  };

  // Automatically update count every 5 seconds
  useEffect(() => {
    if (!user) return;

    fetchNotifications();

    const interval = setInterval(() => {
      fetchUnreadCount();
    }, 5000);

    const handleNotificationUpdate = () => {
      fetchUnreadCount();
      if (isNotificationOpen) {
        fetchNotifications();
      }
    };

    socket.on('notification-update', handleNotificationUpdate);

    return () => {
      clearInterval(interval);
      socket.off('notification-update', handleNotificationUpdate);
    };
  }, [user, isNotificationOpen]);

  // Handle notification click
  const handleNotificationClick = async (notification) => {
    const token = localStorage.getItem('token');

    try {
      if (!notification.isRead) {
        await API.patch(
          `/api/notifications/${notification.id}/read`,
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        setNotifications((prev) =>
          prev.map((item) =>
            item.id === notification.id
              ? { ...item, isRead: true }
              : item
          )
        );

        setUnreadCount((prev) => Math.max(0, prev - 1));
      }

      setIsNotificationOpen(false);

      if (notification.link) {
        router.push(notification.link);
      }
    } catch (error) {
      console.error('Notification click error:', error);
    }
  };

  // Mark all notifications as read
  const handleMarkAllRead = async () => {
    const token = localStorage.getItem('token');

    try {
      await API.patch(
        '/api/notifications/read-all',
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setNotifications((prev) =>
        prev.map((item) => ({ ...item, isRead: true }))
      );

      setUnreadCount(0);
    } catch (error) {
      console.error('Mark all read error:', error);
    }
  };

  // Delete notification
  const handleDeleteNotification = async (id) => {
    const token = localStorage.getItem('token');

    try {
      await API.delete(`/api/notifications/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const deletedNotification = notifications.find(
        (item) => item.id === id
      );

      setNotifications((prev) =>
        prev.filter((item) => item.id !== id)
      );

      if (deletedNotification && !deletedNotification.isRead) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Delete notification error:', error);
    }
  };

  // Theme toggle
  const toggleTheme = () => {
    const nextLight = !isLight;

    setIsLight(nextLight);

    if (nextLight) {
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('qubo-theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('qubo-theme', 'dark');
    }
  };

  // Search
  const handleSearch = (e) => {
    e.preventDefault();

    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (selectedLocation && selectedLocation !== 'All Locations') {
      params.set('city', selectedLocation);
    }

    if (params.toString()) {
      router.push(`/explore?${params.toString()}`);
    } else {
      router.push('/explore');
    }
  };

  // Location selection
  const handleLocationSelect = (city, stateName = '') => {
    const cleanCity = (city || 'All Locations').trim();
    setSelectedLocation(cleanCity);
    localStorage.setItem('qubo-location', cleanCity);
    if (stateName) {
      localStorage.setItem('qubo-state', stateName);
    } else {
      localStorage.removeItem('qubo-state');
    }
    setLocationQuery('');
    setIsLocationOpen(false);
    window.dispatchEvent(
      new CustomEvent('qubo-location-changed', {
        detail: { city: cleanCity, state: stateName },
      })
    );
  };

  // Detect browser location via GPS
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();
          const detectedCity =
            data.address?.city ||
            data.address?.town ||
            data.address?.village ||
            data.address?.state_district ||
            data.address?.state ||
            'Kochi';
          const detectedState = data.address?.state || '';
          handleLocationSelect(detectedCity, detectedState);
        } catch {
          alert('Unable to detect city name automatically. Please search your city below.');
        } finally {
          setDetectingLocation(false);
        }
      },
      () => {
        setDetectingLocation(false);
        alert('Location permission denied. Please search or select your city manually.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const filteredLocations = locations.filter((loc) => {
    const label = loc === 'All Locations' ? 'All India' : loc;
    return label.toLowerCase().includes(locationQuery.trim().toLowerCase());
  });

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    setUser(null);
    setNotifications([]);
    setUnreadCount(0);

    window.location.href = '/';
  };

  // Post Ad
  const handlePostAd = () => {
    const token = localStorage.getItem('token');

    if (!token) {
      router.push(
        `/login?returnTo=${encodeURIComponent('/sell')}`
      );
      return;
    }

    router.push('/sell');
  };

  return (
    <header className="navbar-wrapper">
      <div className="container">
        <nav className="glass-pill-nav" aria-label="Main Navigation">

          {/* Left section */}
          <div className="nav-left">
            <Link href="/" className="nav-brand">
              <img
                src="/logo.png"
                alt="Salencart"
                className="nav-logo"
              />
            </Link>

            <div className="location-wrapper">
              <button
                type="button"
                className="location-badge"
                onClick={() => setIsLocationOpen(!isLocationOpen)}
                aria-label="Select location"
              >
                <MapPin size={15} />
                <span>{selectedLocation === 'All Locations' ? 'All India' : selectedLocation}</span>
                <ChevronDown size={13} />
              </button>

              {isLocationOpen && (
                <div className="location-dropdown">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (locationQuery.trim()) {
                        handleLocationSelect(locationQuery.trim());
                      }
                    }}
                    className="location-search-box"
                  >
                    <Search size={14} />
                    <input
                      type="text"
                      placeholder="Search city or area..."
                      value={locationQuery}
                      onChange={(e) => setLocationQuery(e.target.value)}
                      autoFocus
                    />
                  </form>

                  <button
                    type="button"
                    className="location-detect-btn"
                    onClick={handleDetectLocation}
                    disabled={detectingLocation}
                  >
                    <Navigation size={14} />
                    <span>{detectingLocation ? 'Detecting GPS...' : 'Use Current Location'}</span>
                  </button>

                  <div className="location-list">
                    {locationQuery.trim() &&
                      !filteredLocations.some(
                        (loc) => loc.toLowerCase() === locationQuery.trim().toLowerCase()
                      ) && (
                        <button
                          type="button"
                          className="location-option"
                          onClick={() => handleLocationSelect(locationQuery.trim())}
                        >
                          <MapPin size={13} />
                          <span>Use &ldquo;{locationQuery.trim()}&rdquo;</span>
                        </button>
                      )}

                    {filteredLocations.map((loc) => (
                      <button
                        key={loc}
                        type="button"
                        className={`location-option ${selectedLocation === loc ? 'active' : ''}`}
                        onClick={() => handleLocationSelect(loc)}
                      >
                        <MapPin size={13} />
                        <span>{loc === 'All Locations' ? 'All India' : loc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Search with Live Autocomplete */}
          <div className="nav-search-wrap">
            <form
              className="nav-search"
              onSubmit={(e) => {
                setShowSuggestions(false);
                handleSearch(e);
              }}
            >
              <input
                type="text"
                placeholder="Search products, brands and more..."
                value={search}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setShowSuggestions(true);
                }}
              />

              <button type="submit" aria-label="Search">
                <Search size={20} />
              </button>
            </form>

            {showSuggestions && suggestions.length > 0 && (
              <div className="search-suggestions-dropdown">
                {suggestions.map((item) => (
                  <Link
                    key={item.id}
                    href={`/listing/${item.id}`}
                    className="search-suggestion-item"
                    onClick={() => setShowSuggestions(false)}
                  >
                    {item.images?.[0] ? (
                      <img src={item.images[0]} alt={item.title} className="suggestion-thumb" />
                    ) : (
                      <div className="suggestion-thumb empty" />
                    )}
                    <div className="suggestion-meta">
                      <strong>{item.title}</strong>
                      <span>
                        ₹{Number(item.price).toLocaleString('en-IN')} • {item.city || 'India'}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Right section */}
          <div className="nav-right">

            <Link href="/explore" className="nav-action nav-desktop-only">
              <Compass size={21} />
              <span>Explore</span>
            </Link>

            <div className="nav-categories-wrap nav-desktop-only">
              <button
                type="button"
                className="nav-action"
                onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
                aria-expanded={isCategoriesOpen}
              >
                <LayoutGrid size={21} />
                <span>Categories</span>
              </button>

              {isCategoriesOpen && (
                <div className="categories-dropdown">
                  <Link
                    href="/explore"
                    className="category-drop-item all"
                    onClick={() => setIsCategoriesOpen(false)}
                  >
                    All Categories
                  </Link>
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/explore?category=${cat.slug}`}
                      className="category-drop-item"
                      onClick={() => setIsCategoriesOpen(false)}
                    >
                      <span>{cat.name}</span>
                      {typeof cat._count?.listings === 'number' && (
                        <small>{cat._count.listings}</small>
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link href="/wishlist" className="nav-action">
              <Heart size={21} />
              <span>Wishlist</span>
            </Link>

            <Link href="/messages" className="nav-action">
              <MessageCircle size={21} />
              <span>Chat</span>
            </Link>

            {/* Notifications */}
            {user && (
              <div className="notification-wrapper">
                <button
                  type="button"
                  className="nav-action notification-bell"
                  onClick={() => {
                    const nextState = !isNotificationOpen;

                    setIsNotificationOpen(nextState);

                    if (nextState) {
                      fetchNotifications();
                    }
                  }}
                  aria-label="Notifications"
                >
                  <Bell size={23} />

                  {unreadCount > 0 && (
                    <span className="notification-badge">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}

                  <span>Notifications</span>
                </button>

                {isNotificationOpen && (
                  <div className="notification-dropdown">

                    <div className="notification-header">
                      <h3>Notifications</h3>

                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={handleMarkAllRead}
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="notification-list">
                      {notificationLoading ? (
                        <p className="notification-empty">
                          Loading notifications...
                        </p>
                      ) : notifications.length === 0 ? (
                        <p className="notification-empty">
                          No notifications yet
                        </p>
                      ) : (
                        notifications.map((notification) => (
                          <div
                            key={notification.id}
                            className={`notification-item ${notification.isRead ? '' : 'unread'
                              }`}
                          >
                            <button
                              type="button"
                              className="notification-content"
                              onClick={() =>
                                handleNotificationClick(notification)
                              }
                            >
                              <strong>{notification.title}</strong>

                              <p>{notification.message}</p>

                              <small>
                                {new Date(
                                  notification.createdAt
                                ).toLocaleString()}
                              </small>
                            </button>

                            <button
                              type="button"
                              className="notification-delete"
                              onClick={() =>
                                handleDeleteNotification(notification.id)
                              }
                              aria-label="Delete notification"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Profile */}
            {user ? (
              <div className="nav-profile">
                <button
                  type="button"
                  className="nav-action profile-link"
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                >
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name || 'Profile'} className="nav-user-avatar" />
                  ) : (
                    <User size={23} />
                  )}

                  <span>
                    {user.name || user.fullName || 'My Account'}
                  </span>

                  <ChevronDown size={16} />
                </button>

                {isProfileOpen && (
                  <div className="profile-dropdown">

                    <Link
                      href="/profile"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      <User size={16} />
                      My Profile
                    </Link>

                    <Link
                      href="/dashboard"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      <Package size={16} />
                      My Ads
                    </Link>

                    {user.role === 'ADMIN' && (
                      <Link
                        href="/admin"
                        onClick={() => setIsProfileOpen(false)}
                      >
                        <Shield size={16} />
                        Admin Panel
                      </Link>
                    )}

                    <Link
                      href="/wishlist"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      <Heart size={16} />
                      Wishlist
                    </Link>

                    <Link
                      href="/recently-viewed"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      <Clock size={16} />
                      Recently Viewed
                    </Link>

                    <Link
                      href="/settings"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      <Settings size={16} />
                      Settings
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                    >
                      Logout
                    </button>

                  </div>
                )}
              </div>
            ) : (
              <Link href="/login" className="nav-action">
                <User size={23} />
                <span>Login</span>
              </Link>
            )}

            {/* Theme toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="theme-toggle-btn"
            >
              {isLight ? (
                <Moon size={16} />
              ) : (
                <Sun size={16} />
              )}
            </button>

            {/* Post Ad */}
            <button
              type="button"
              onClick={handlePostAd}
              className="btn-primary sell-btn"
            >
              <Plus size={15} />
              <span>Post Ad</span>
            </button>

            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle menu"
            >
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

          </div>
        </nav>

        {/* Mobile drawer */}
        {isMenuOpen && (
          <div className="mobile-drawer glass-panel">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setIsMenuOpen(false)}
                className="mobile-link"
              >
                {link.label}
              </Link>
            ))}

            <button
              type="button"
              className="mobile-link"
              style={{ textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px' }}
              onClick={() => {
                setIsMenuOpen(false);
                handleDetectLocation();
              }}
            >
              <Navigation size={15} />
              <span>
                {selectedLocation === 'All Locations'
                  ? 'Use GPS Location'
                  : `Location: ${selectedLocation} (Update GPS)`}
              </span>
            </button>

            <Link href="/messages" className="mobile-link" onClick={() => setIsMenuOpen(false)}>
              Chat
            </Link>

            <Link href="/wishlist" className="mobile-link" onClick={() => setIsMenuOpen(false)}>
              Wishlist
            </Link>

            <Link href="/profile" className="mobile-link" onClick={() => setIsMenuOpen(false)}>
              Profile
            </Link>

            {user?.role === 'ADMIN' && (
              <Link href="/admin" className="mobile-link" onClick={() => setIsMenuOpen(false)}>
                Admin Panel
              </Link>
            )}

            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setIsMenuOpen(false);
                handlePostAd();
              }}
            >
              <Plus size={15} />
              Post Ad
            </button>
          </div>
        )}

      </div>
    </header>
  );
}
