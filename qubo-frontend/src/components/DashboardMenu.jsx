'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Package,
  Heart,
  Star,
  Settings,
  ChevronRight,
  LogOut,
  MessageCircle,
} from 'lucide-react';

export default function DashboardMenu({ user: propUser, isSeller }) {
  const [currentUser, setCurrentUser] = useState(propUser || null);

  useEffect(() => {
    if (propUser) {
      setCurrentUser(propUser);
    } else {
      const saved = localStorage.getItem('user');
      if (saved) {
        try {
          setCurrentUser(JSON.parse(saved));
        } catch {
          // ignore parsing error
        }
      }
    }
  }, [propUser]);

  const sellerProfileHref = currentUser?.id
    ? `/seller/${currentUser.id}`
    : '/profile';

  const menuItems = [
    {
      icon: Package,
      title: 'My Ads',
      description: 'Manage your posted advertisements',
      href: '/dashboard/my-ads',
    },
    {
      icon: MessageCircle,
      title: 'Messages & Chats',
      description: 'View conversations with buyers and sellers',
      href: '/messages',
    },
    {
      icon: Heart,
      title: 'Saved Ads',
      description: 'Products you have saved to your wishlist',
      href: '/wishlist',
    },
    {
      icon: Star,
      title: 'Public Profile & Ratings',
      description: 'View your public seller profile and customer reviews',
      href: sellerProfileHref,
    },
    {
      icon: Settings,
      title: 'Account Settings',
      description: 'Manage your personal details and account preferences',
      href: '/profile',
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  return (
    <section className="dash-menu-card">
      <h2 className="dash-menu-title">My Account</h2>

      {menuItems.map((item) => {
        const Icon = item.icon;
        return (
          <Link key={item.title} href={item.href} className="dash-menu-item">
            <div className="dash-menu-icon">
              <Icon size={20} />
            </div>
            <div className="dash-menu-text">
              <div className="dash-menu-heading">{item.title}</div>
              <div className="dash-menu-sub">{item.description}</div>
            </div>
            <ChevronRight size={18} className="dash-menu-chevron" />
          </Link>
        );
      })}

      <button type="button" onClick={handleLogout} className="dash-logout-btn">
        <div className="dash-logout-icon">
          <LogOut size={20} />
        </div>
        <span>Logout</span>
      </button>
    </section>
  );
}
