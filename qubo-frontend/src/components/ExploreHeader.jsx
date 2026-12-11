'use client';

import { SlidersHorizontal, ArrowUpDown } from 'lucide-react';

export default function ExploreHeader({
  count,
  location = 'All Locations',
  sortBy,
  onSortChange,
  isMobileFilterOpen,
  onToggleMobileFilter,
}) {
  const locationLabel =
    location && location !== 'All Locations' ? `in ${location}` : 'across India';

  return (
    <div className='explore-header'>
      <div>
        <h1 className='explore-title'>Explore Marketplace</h1>
        <p className='explore-count'>
          Showing {count} {count === 1 ? 'ad' : 'ads'} {locationLabel}
        </p>
      </div>

      <div className='explore-actions'>
        <button
          type='button'
          onClick={onToggleMobileFilter}
          className='filter-toggle-btn'
          aria-expanded={isMobileFilterOpen}
        >
          <SlidersHorizontal size={15} />
          <span>Filters</span>
        </button>

        <div className='sort-select-wrap'>
          <ArrowUpDown size={14} />
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className='sort-select'
            aria-label='Sort listings'
          >
            <option value='nearby'>Nearest / Recommended</option>
            <option value='newest'>Newest First</option>
            <option value='price_low'>Price: Low to High</option>
            <option value='price_high'>Price: High to Low</option>
          </select>
        </div>
      </div>
    </div>
  );
}
