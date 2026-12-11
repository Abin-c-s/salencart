'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { UserRound, ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProfileForm from '@/components/ProfileForm';

export default function ProfilePage() {
  const [avatarUrl, setAvatarUrl] = useState('');
  const handleAvatarUpdate = useCallback((url) => setAvatarUrl(url), []);

  return (
    <main className="profile-page">
      <Navbar />

      <div className="profile-container">
        <Link href="/dashboard" className="profile-back">
          <ArrowLeft size={16} />
          <span>Back to Dashboard</span>
        </Link>

        <header className="profile-heading">
          <p>MY ACCOUNT</p>
          <h1>My Profile</h1>
          <span>Manage your personal information and photo.</span>
        </header>

        <section className="profile-card">
          <div className="profile-avatar-section">
            <div className="profile-avatar" style={{ overflow: 'hidden' }}>
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Profile avatar"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <UserRound size={36} />
              )}
            </div>

            <div>
              <h2>Personal Information</h2>
              <p>Update your account details below.</p>
            </div>
          </div>

          <ProfileForm onAvatarUpdate={handleAvatarUpdate} />
        </section>
      </div>

      <Footer />
    </main>
  );
}
