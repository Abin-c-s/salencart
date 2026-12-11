'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight } from 'lucide-react';
import API from '@/lib/api';

export default function RegisterForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await API.post('/api/users/register', {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });

      if (response.data?.success) {
        setSuccess('Account created successfully! Redirecting to login...');
        setTimeout(() => {
          router.push('/login');
        }, 1200);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='auth-form-wrap'>
      <div className='auth-form-header'>
        <p className='auth-form-tag'>JOIN QUBO</p>
        <h2 className='auth-form-title'>Create Account</h2>
        <p className='auth-form-subtitle'>Start buying and selling across India in minutes.</p>
      </div>

      <form onSubmit={handleSubmit} className='auth-form'>
        <div className='form-group'>
          <label htmlFor='reg-name' className='form-label'>Full Name</label>
          <div className='auth-input-group'>
            <User size={18} className='auth-input-icon' />
            <input
              id='reg-name'
              required
              name='name'
              value={form.name}
              onChange={handleChange}
              placeholder='Your full name'
              className='auth-input'
              disabled={loading}
            />
          </div>
        </div>

        <div className='form-group'>
          <label htmlFor='reg-email' className='form-label'>Email Address</label>
          <div className='auth-input-group'>
            <Mail size={18} className='auth-input-icon' />
            <input
              id='reg-email'
              required
              type='email'
              name='email'
              value={form.email}
              onChange={handleChange}
              placeholder='you@example.com'
              className='auth-input'
              disabled={loading}
            />
          </div>
        </div>

        <div className='form-group'>
          <label htmlFor='reg-password' className='form-label'>Password</label>
          <div className='auth-input-group'>
            <Lock size={18} className='auth-input-icon' />
            <input
              id='reg-password'
              required
              type={showPassword ? 'text' : 'password'}
              name='password'
              value={form.password}
              onChange={handleChange}
              placeholder='Create a strong password'
              className='auth-input'
              disabled={loading}
            />
            <button
              type='button'
              onClick={() => setShowPassword(!showPassword)}
              className='auth-eye-btn'
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {error && (
          <p style={{ color: '#ef4444', fontSize: '14px', margin: '4px 0 0 0' }}>
            {error}
          </p>
        )}

        {success && (
          <p style={{ color: '#22c55e', fontSize: '14px', margin: '4px 0 0 0' }}>
            {success}
          </p>
        )}

        <button type='submit' className='btn-primary auth-submit-btn' disabled={loading}>
          {loading ? (
            <span>Creating Account...</span>
          ) : (
            <>
              <span>Create Account</span>
              <ArrowRight size={18} />
            </>
          )}
        </button>
      </form>

      <div className='auth-divider'>ALREADY A MEMBER?</div>

      <Link href='/login' className='auth-switch-link'>Sign in to existing account</Link>

      <p className='auth-terms'>
        By registering, you agree to QUBO&apos;s Terms of Service and Privacy Policy.
      </p>
    </div>
  );
}
