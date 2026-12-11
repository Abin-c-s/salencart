import Link from 'next/link';
import { Heart, Search } from 'lucide-react';

export default function FavoritesEmpty() {
  return (
    <section className="myads-empty-card">
      <div className="favs-empty-icon">
        <Heart size={36} />
      </div>

      <h2 className="myads-empty-title">No Favorites Yet</h2>

      <p className="myads-empty-desc">
        Save products you like while exploring QUBO.
        You can find all your favorite listings here.
      </p>

      <Link href="/explore" className="myads-post-btn">
        <Search size={18} />
        <span>Explore Listings</span>
      </Link>
    </section>
  );
}
