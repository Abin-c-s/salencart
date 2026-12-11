
'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  Send,
  ArrowLeft,
  Clock,
} from 'lucide-react';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import API from '@/lib/api';

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [sending, setSending] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMessage('');
    setErrorMessage('');

    try {
      setSending(true);
      const res = await API.post('/api/contact', form);
      if (res.data?.success) {
        setStatusMessage(res.data.message);
        setForm({ name: '', email: '', subject: '', message: '' });
      }
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || 'Unable to send message. Please try again.'
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="contact-page">
      <Navbar />

      <div className="contact-container">

        <Link href="/help" className="contact-back">
          <ArrowLeft size={17} />
          Back to Help Center
        </Link>

        <header className="contact-heading">
          <p>WE ARE HERE TO HELP</p>
          <h1>Contact Us</h1>
          <span>
            Have a question or need assistance? Send us a message.
          </span>
        </header>

        <div className="contact-layout">

          {/* Contact Information */}
          <section className="contact-info-card">
            <h2>Get in Touch</h2>

            <p className="contact-info-description">
              Have questions about buying, selling or your QUBO account?
              We would love to hear from you.
            </p>

            <div className="contact-info-list">

              <div className="contact-info-item">
                <div className="contact-info-icon">
                  <Mail size={21} />
                </div>
                <div>
                  <h3>Email Support</h3>
                  <p>Support email coming soon</p>
                </div>
              </div>

              <div className="contact-info-item">
                <div className="contact-info-icon">
                  <Phone size={21} />
                </div>
                <div>
                  <h3>Phone Support</h3>
                  <p>Contact number coming soon</p>
                </div>
              </div>

              <div className="contact-info-item">
                <div className="contact-info-icon">
                  <MapPin size={21} />
                </div>
                <div>
                  <h3>Location</h3>
                  <p>Kerala, India</p>
                </div>
              </div>

              <div className="contact-info-item">
                <div className="contact-info-icon">
                  <Clock size={21} />
                </div>
                <div>
                  <h3>Support Hours</h3>
                  <p>Details coming soon</p>
                </div>
              </div>

            </div>

            <div className="contact-info-note">
              <MessageCircle size={20} />
              <p>
                Our support team will help you with your marketplace queries.
              </p>
            </div>
          </section>

          {/* Contact Form */}
          <section className="contact-form-card">
            <h2>Send Us a Message</h2>
            <p>Fill in the details and we will get back to you.</p>

            <form onSubmit={handleSubmit} className="contact-form">

              <div className="contact-field">
                <label htmlFor="contact-name">Full Name *</label>
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-email">Email Address *</label>
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-subject">Subject *</label>
                <input
                  id="contact-subject"
                  type="text"
                  name="subject"
                  placeholder="What is your query about?"
                  value={form.subject}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-message">Message *</label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows="5"
                  placeholder="Write your message here..."
                  value={form.message}
                  onChange={handleChange}
                  required
                />
              </div>

              {statusMessage && (
                <p style={{ color: '#22c55e', fontSize: '14px', marginBottom: '12px' }}>
                  {statusMessage}
                </p>
              )}
              {errorMessage && (
                <p style={{ color: '#ef4444', fontSize: '14px', marginBottom: '12px' }}>
                  {errorMessage}
                </p>
              )}

              <button type="submit" className="contact-submit-btn" disabled={sending}>
                {sending ? 'Sending...' : 'Send Message'}
                <Send size={18} />
              </button>

            </form>
          </section>

        </div>
      </div>

      <Footer />
    </main>
  );
}
