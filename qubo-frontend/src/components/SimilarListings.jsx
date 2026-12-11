'use client';

import { useEffect, useState } from 'react';
import ListingCard from '@/components/ListingCard';
import API from '@/lib/api';

export default function SimilarListings({ listing }) {
  const [similar, setSimilar] = useState([]);

  useEffect(() => {
    if (!listing?.id || !listing?.categoryId) return;

    API.get('/api/listings', {
      params: {
        categoryId: listing.categoryId,
        excludeId: listing.id,
        limit: 4,
      },
    })
      .then((res) => {
        if (res.data?.success) {
          setSimilar(res.data.listings || []);
        }
      })
      .catch(() => {});
  }, [listing?.id, listing?.categoryId]);

  if (!listing || similar.length === 0) return null;

  return (
    <section className='similar-section'>
      <div className='similar-header'>
        <p className='similar-tag'>YOU MAY ALSO LIKE</p>
        <h2 className='similar-title'>Similar Listings</h2>
      </div>

      <div className='similar-grid'>
        {similar.map((item) => (
          <ListingCard key={item.id} listing={item} />
        ))}
      </div>
    </section>
  );
}
