'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { UserRound, Mail, Phone, MapPin, Save, Camera } from 'lucide-react';
import API from '@/lib/api';

export default function ProfileForm({ onAvatarUpdate }) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login?returnTo=/profile');
      return;
    }

    API.get('/api/users/profile', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        const u = res.data?.user;
        if (u) {
          setForm({
            name: u.name || '',
            email: u.email || '',
            phone: u.phone || '',
            location: u.location || '',
          });
          if (u.avatar) {
            setAvatarPreview(u.avatar);
            onAvatarUpdate?.(u.avatar);
          }
        }
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Unable to load profile');
      })
      .finally(() => setLoading(false));
  }, [router, onAvatarUpdate]);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleAvatarSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    const previewUrl = URL.createObjectURL(file);
    setAvatarPreview(previewUrl);
    onAvatarUpdate?.(previewUrl);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    try {
      setSaving(true);
      const formData = new FormData();
      formData.append('name', form.name.trim());
      formData.append('phone', form.phone.trim());
      formData.append('location', form.location.trim());
      if (avatarFile) {
        formData.append('avatar', avatarFile);
      }

      const res = await API.put('/api/users/profile', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      if (res.data?.success && res.data?.user) {
        const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
        const updatedUser = { ...currentUser, ...res.data.user };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        if (res.data.user.avatar) {
          setAvatarPreview(res.data.user.avatar);
          onAvatarUpdate?.(res.data.user.avatar);
        }
        setMessage('Profile updated successfully!');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p style={{ color: 'var(--muted)' }}>Loading your profile...</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="profile-form">
      <div className="profile-field">
        <label htmlFor="profile-avatar-input">Profile Photo</label>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {avatarPreview && (
            <img
              src={avatarPreview}
              alt="Profile preview"
              style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border)' }}
            />
          )}
          <label htmlFor="profile-avatar-input" className="btn-secondary" style={{ cursor: 'pointer', padding: '8px 14px', fontSize: '13px' }}>
            <Camera size={15} />
            <span>{avatarPreview ? 'Change Photo' : 'Upload Photo'}</span>
          </label>
          <input
            id="profile-avatar-input"
            type="file"
            accept="image/*"
            onChange={handleAvatarSelect}
            style={{ display: 'none' }}
          />
        </div>
      </div>

      <div className="profile-field">
        <label htmlFor="profile-name">Full Name</label>
        <div className="profile-input-wrap">
          <UserRound size={18} />
          <input
            id="profile-name"
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter your full name"
            required
          />
        </div>
      </div>

      <div className="profile-field">
        <label htmlFor="profile-email">Email Address</label>
        <div className="profile-input-wrap">
          <Mail size={18} />
          <input
            id="profile-email"
            type="email"
            name="email"
            value={form.email}
            disabled
            style={{ opacity: 0.7, cursor: 'not-allowed' }}
          />
        </div>
      </div>

      <div className="profile-field">
        <label htmlFor="profile-phone">Phone Number</label>
        <div className="profile-input-wrap">
          <Phone size={18} />
          <input
            id="profile-phone"
            type="tel"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="Enter your phone number"
          />
        </div>
      </div>

      <div className="profile-field">
        <label htmlFor="profile-location">City / Location</label>
        <div className="profile-input-wrap">
          <MapPin size={18} />
          <input
            id="profile-location"
            type="text"
            name="location"
            value={form.location}
            onChange={handleChange}
            placeholder="e.g. Kochi, Kerala"
          />
        </div>
      </div>

      {message && <p style={{ color: '#22c55e', fontSize: '14px' }}>{message}</p>}
      {error && <p style={{ color: '#ef4444', fontSize: '14px' }}>{error}</p>}

      <div className="profile-actions">
        <button type="submit" className="profile-save-btn" disabled={saving}>
          <Save size={18} />
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </button>

        <Link href="/dashboard" className="profile-cancel-btn">
          Cancel
        </Link>
      </div>
    </form>
  );
}
