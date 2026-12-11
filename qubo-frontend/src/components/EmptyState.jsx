'use client';

import { SearchX } from 'lucide-react';

export default function EmptyState({ onReset }) {
  return (
    <div className='empty-state'>
      <SearchX size={44} className='empty-icon' />
      <h3 className='empty-title'>No listings found</h3>
      <p className='empty-desc'>No ads match your current filters. Try changing your filters.</p>
      <button type='button' onClick={onReset} className='btn-primary'>
        Clear all filters
      </button>
    </div>
  );
}
