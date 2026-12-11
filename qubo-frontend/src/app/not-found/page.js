
import Link from 'next/link';
import { Search, Home, ArrowLeft, Compass } from 'lucide-react';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function NotFound() {
  return (
    <main className="not-found-page">
      <Navbar />

      <section className="not-found-container">

        <div className="not-found-card">

          <div className="not-found-icon">
            <Compass size={42} />
          </div>

          <p className="not-found-label">OOPS! PAGE NOT FOUND</p>

          <h1>404</h1>

          <h2>Looks like you're lost!</h2>

          <p className="not-found-description">
            The page you're looking for doesn't exist or may have
            been moved. Let's help you find something great on QUBO.
          </p>

          <div className="not-found-actions">

            <Link href="/" className="not-found-home-btn">
              <Home size={18} />
              Back to Home
            </Link>

            <Link href="/explore" className="not-found-explore-btn">
              <Search size={18} />
              Explore Listings
            </Link>

          </div>

          <Link href="/" className="not-found-back">
            <ArrowLeft size={16} />
            Return to Homepage
          </Link>

        </div>

      </section>

      <Footer />
    </main>
  );
}
