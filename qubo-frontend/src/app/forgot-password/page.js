'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, ArrowLeft, ArrowRight, KeyRound, ShieldCheck } from 'lucide-react';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import API from '@/lib/api';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [devCode, setDevCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleRequestCode = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    try {
      setLoading(true);
      setError('');
      setMessage('');
      const res = await API.post('/api/users/forgot-password', { email: email.trim() });
      if (res.data?.success) {
        setStep(2);
        setDevCode(res.data.devCode || '');
        setMessage(res.data.message || 'Verification code generated.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to send reset code.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      setMessage('');
      const res = await API.post('/api/users/reset-password', {
        email: email.trim(),
        code: code.trim(),
        newPassword,
      });

      if (res.data?.success) {
        setMessage(res.data.message);
        setTimeout(() => router.push('/login'), 1500);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="forgot-page">
      <Navbar />

      <div className="forgot-container">
        <section className="forgot-card">
          <div className="forgot-icon">
            <KeyRound size={34} />
          </div>

          <p className="forgot-label">ACCOUNT RECOVERY</p>
          <h1>{step === 1 ? 'Forgot Password?' : 'Reset Password'}</h1>

          <p className="forgot-description">
            {step === 1
              ? 'Enter the email address associated with your QUBO account to get a 6-digit verification code.'
              : `Enter the 6-digit verification code for ${email} and choose a new password.`}
          </p>

          {step === 1 ? (
            <form onSubmit={handleRequestCode} className="forgot-form">
              <label htmlFor="forgot-email">Email Address</label>
              <div className="forgot-input">
                <Mail size={19} />
                <input
                  id="forgot-email"
                  type="email"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              {error && <p style={{ color: '#ef4444', fontSize: '13px', marginBottom: '10px' }}>{error}</p>}

              <button type="submit" className="forgot-submit" disabled={loading}>
                {loading ? 'Sending...' : 'Send Reset Code'}
                <ArrowRight size={18} />
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="forgot-form">
              {devCode && (
                <div style={{ marginBottom: '14px', padding: '10px 12px', borderRadius: '10px', background: 'rgba(61, 242, 192, 0.12)', border: '1px solid rgba(61, 242, 192, 0.35)', fontSize: '13px', color: 'var(--text)' }}>
                  Your verification code: <strong>{devCode}</strong>
                </div>
              )}

              <label htmlFor="reset-code">6-Digit Code</label>
              <div className="forgot-input">
                <ShieldCheck size={19} />
                <input
                  id="reset-code"
                  type="text"
                  placeholder="Enter 6-digit code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required
                />
              </div>

              <label htmlFor="reset-pass">New Password (min 8 characters)</label>
              <div className="forgot-input">
                <Lock size={19} />
                <input
                  id="reset-pass"
                  type="password"
                  placeholder="Enter new password"
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>

              {message && <p style={{ color: '#22c55e', fontSize: '13px', marginBottom: '10px' }}>{message}</p>}
              {error && <p style={{ color: '#ef4444', fontSize: '13px', marginBottom: '10px' }}>{error}</p>}

              <button type="submit" className="forgot-submit" disabled={loading}>
                {loading ? 'Updating...' : 'Reset Password'}
                <ArrowRight size={18} />
              </button>
            </form>
          )}

          <Link href="/login" className="forgot-back">
            <ArrowLeft size={17} />
            Back to Login
          </Link>
        </section>
      </div>

      <Footer />
    </main>
  );
}
