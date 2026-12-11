import Link from 'next/link';
import { Package, Plus, LayoutGrid } from 'lucide-react';

export default function MyAdsEmpty({ activeTab }) {
  const title = activeTab === 'All Ads' ? 'No Ads Posted Yet' : `No ${activeTab} Ads`;

  return (
    <>
      <section className="myads-empty-card">
        <div className="myads-empty-icon">
          <Package size={36} />
        </div>

        <h2 className="myads-empty-title">{title}</h2>

        <p className="myads-empty-desc">
          Your advertisements will appear here after you publish them on QUBO.
          Start selling and connect with buyers.
        </p>

        <Link href="/sell" className="myads-post-btn">
          <Plus size={18} />
          <span>Post Your First Ad</span>
        </Link>
      </section>

      <div className="myads-note-card">
        <LayoutGrid size={18} className="myads-note-icon" />
        <p className="myads-note-text">
          You can manage your product details, update prices and track your advertisement status
          from this page once your ads are connected.
        </p>
      </div>
    </>
  );
}
