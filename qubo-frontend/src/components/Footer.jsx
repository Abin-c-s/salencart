'use client';

import Link from 'next/link';
import { ArrowUp, MapPin } from 'lucide-react';

const marketplaceLinks = [
  { label: 'Vehicles (Cars & Bikes)', href: '/explore?category=vehicles' },
  { label: 'Electronics & Mobiles', href: '/explore?category=electronics' },
  { label: 'Properties & Flats', href: '/explore?category=properties' },
  { label: 'Home & Furniture', href: '/explore?category=home-furniture' },
  { label: 'Fashion & Lifestyle', href: '/explore?category=fashion' },
];

const companyLinks = [
  { label: 'Explore Marketplace', href: '/explore' },
  { label: 'Post Free Ad', href: '/sell' },
  { label: 'Help & Safety Tips', href: '/help' },
  { label: 'Contact Support', href: '/contact' },
];

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className='footer-wrapper'>
      <div className='container'>
        <div className='footer-top'>
          <div className='footer-brand-col'>
            <span className='footer-logo gradient-text'>QUBO</span>
            <p className='footer-desc'>
              India’s modern buy &amp; sell community. Discover trusted deals from neighbors across Bengaluru, Mumbai, Delhi, Kochi, and all of India.
            </p>
            <div className='footer-loc'>
              <MapPin size={14} className='loc-icon' />
              <span>All India Marketplace</span>
            </div>
          </div>

          <div className='footer-links-grid'>
            <div className='footer-col'>
              <h4 className='col-title'>POPULAR CATEGORIES</h4>
              <ul className='links-list'>
                {marketplaceLinks.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className='footer-link'>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className='footer-col'>
              <h4 className='col-title'>QUICK LINKS</h4>
              <ul className='links-list'>
                {companyLinks.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className='footer-link'>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Massive Gradient Wordmark */}
        <div className='footer-wordmark-wrap' aria-hidden='true'>
          <h2 className='massive-wordmark'>QUBO.IN</h2>
        </div>

        <div className='footer-bottom'>
          <p>© 2026 QUBO Marketplace. Crafted with care for India.</p>

          <button
            type='button'
            onClick={scrollToTop}
            aria-label='Back to top of page'
            className='back-to-top-btn'
          >
            <span>Back to Top</span>
            <ArrowUp size={15} />
          </button>
        </div>
      </div>
    </footer>
  );
}
