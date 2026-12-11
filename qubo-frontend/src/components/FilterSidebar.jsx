'use client';

import { useEffect, useState } from 'react';
import {
  locations,
  conditions,
  categoryFiltersConfig,
  budgetPresetsByCategory,
} from '@/lib/data';
import { RotateCcw, ChevronUp, ChevronDown, Search } from 'lucide-react';
import API from '@/lib/api';

// Collapsible OLX-style filter section
function FilterAccordion({ title, subtitle, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className='olx-filter-section'>
      <button
        type='button'
        className='olx-filter-trigger'
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <span>{title}</span>
        {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>

      {open && (
        <div className='olx-filter-body'>
          {subtitle && <p className='olx-filter-subtitle'>{subtitle}</p>}
          {children}
        </div>
      )}
    </div>
  );
}

export default function FilterSidebar({
  selectedCategory,
  onCategoryChange,
  selectedLocation,
  onLocationChange,
  selectedCondition,
  onConditionChange,
  minPrice,
  maxPrice,
  onPriceChange,
  onBudgetPreset,
  extraFilters = {},
  onExtraFilterChange,
  onReset,
}) {
  const [categories, setCategories] = useState([]);
  const [searchTerms, setSearchTerms] = useState({});

  useEffect(() => {
    API.get('/api/categories')
      .then((res) => {
        if (res.data?.success) {
          setCategories(res.data.categories || []);
        }
      })
      .catch((error) => {
        console.error('Failed to fetch filter categories:', error);
      });
  }, []);

  const budgets =
    budgetPresetsByCategory[selectedCategory] || budgetPresetsByCategory.default;

  const dynamicSections = categoryFiltersConfig[selectedCategory] || [];

  const handleCheckboxToggle = (key, option) => {
    const currentList = Array.isArray(extraFilters[key]) ? extraFilters[key] : [];
    const exists = currentList.includes(option);
    const updated = exists
      ? currentList.filter((item) => item !== option)
      : [...currentList, option];
    onExtraFilterChange(key, updated);
  };

  return (
    <aside className='filter-sidebar'>
      <div className='filter-header'>
        <h2 className='filter-title'>Filters</h2>
        <button type='button' onClick={onReset} className='filter-reset-btn'>
          <RotateCcw size={13} />
          <span>Reset</span>
        </button>
      </div>

      {/* Categories Tree */}
      <FilterAccordion title='CATEGORIES' defaultOpen={true}>
        <div className='olx-category-tree'>
          <button
            type='button'
            onClick={() => onCategoryChange('all')}
            className={`olx-cat-row ${selectedCategory === 'all' ? 'active' : ''}`}
          >
            <span>All Categories</span>
          </button>

          {categories.map((cat) => (
            <button
              type='button'
              key={cat.id}
              onClick={() => onCategoryChange(cat.slug)}
              className={`olx-cat-row ${selectedCategory === cat.slug ? 'active' : ''}`}
            >
              <span>{cat.name}</span>
              {typeof cat._count?.listings === 'number' && (
                <small>({cat._count.listings})</small>
              )}
            </button>
          ))}
        </div>
      </FilterAccordion>

      {/* Locations */}
      <FilterAccordion title='LOCATIONS' defaultOpen={true}>
        <select
          id='loc-select'
          value={selectedLocation}
          onChange={(e) => onLocationChange(e.target.value)}
          className='filter-select'
        >
          {selectedLocation &&
            selectedLocation !== 'All Locations' &&
            !locations.includes(selectedLocation) && (
              <option value={selectedLocation}>{selectedLocation}</option>
            )}
          {locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc === 'All Locations' ? 'All India (Nearby First)' : loc}
            </option>
          ))}
        </select>
      </FilterAccordion>

      {/* Budget */}
      <FilterAccordion title='BUDGET' subtitle='Choose a range below (₹)' defaultOpen={true}>
        <div className='filter-pills' style={{ marginBottom: '10px' }}>
          {budgets.map((preset) => {
            const isActive =
              String(minPrice) === preset.min && String(maxPrice) === preset.max;
            return (
              <button
                key={preset.label}
                type='button'
                onClick={() => onBudgetPreset(preset.min, preset.max)}
                className={`filter-pill ${isActive ? 'active' : ''}`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className='olx-range-row'>
          <input
            type='number'
            placeholder='Min ₹'
            aria-label='Minimum price'
            value={minPrice}
            onChange={(e) => onPriceChange('min', e.target.value)}
            className='price-input'
          />
          <span className='olx-range-to'>to</span>
          <input
            type='number'
            placeholder='Max ₹'
            aria-label='Maximum price'
            value={maxPrice}
            onChange={(e) => onPriceChange('max', e.target.value)}
            className='price-input'
          />
        </div>
      </FilterAccordion>

      {/* Category-Specific Dynamic OLX Filters */}
      {dynamicSections.map((section) => {
        if (section.type === 'range') {
          return (
            <FilterAccordion
              key={section.key}
              title={section.label}
              subtitle={section.subtitle}
              defaultOpen={true}
            >
              <div className='olx-range-row'>
                <input
                  type='number'
                  placeholder={section.minPlaceholder || 'Min'}
                  value={extraFilters[section.minKey] || ''}
                  onChange={(e) => onExtraFilterChange(section.minKey, e.target.value)}
                  className='price-input'
                />
                <span className='olx-range-to'>to</span>
                <input
                  type='number'
                  placeholder={section.maxPlaceholder || 'Max'}
                  value={extraFilters[section.maxKey] || ''}
                  onChange={(e) => onExtraFilterChange(section.maxKey, e.target.value)}
                  className='price-input'
                />
              </div>
            </FilterAccordion>
          );
        }

        const query = (searchTerms[section.key] || '').trim().toLowerCase();
        const visibleOptions =
          section.type === 'search-checkboxes' && query
            ? section.options.filter((opt) => opt.toLowerCase().includes(query))
            : section.options;

        const selectedList = Array.isArray(extraFilters[section.key])
          ? extraFilters[section.key]
          : [];

        return (
          <FilterAccordion
            key={section.key}
            title={section.label}
            subtitle={section.subtitle}
            defaultOpen={true}
          >
            {section.type === 'search-checkboxes' && (
              <div className='olx-filter-search'>
                <Search size={14} />
                <input
                  type='text'
                  placeholder={section.placeholder || 'Search...'}
                  value={searchTerms[section.key] || ''}
                  onChange={(e) =>
                    setSearchTerms((prev) => ({
                      ...prev,
                      [section.key]: e.target.value,
                    }))
                  }
                />
              </div>
            )}

            <div className='olx-checkbox-list'>
              {visibleOptions.length === 0 ? (
                <p style={{ fontSize: '12px', color: 'var(--muted)' }}>
                  No matching options
                </p>
              ) : (
                visibleOptions.map((option) => (
                  <label key={option} className='olx-checkbox-item'>
                    <input
                      type='checkbox'
                      checked={selectedList.includes(option)}
                      onChange={() => handleCheckboxToggle(section.key, option)}
                    />
                    <span>{option}</span>
                  </label>
                ))
              )}
            </div>
          </FilterAccordion>
        );
      })}

      {/* Condition (skip for Jobs/Services where condition isn't needed) */}
      {!['jobs', 'services'].includes(selectedCategory) && (
        <FilterAccordion title='CONDITION' subtitle='Choose from below options' defaultOpen={false}>
          <div className='filter-pills'>
            {conditions.map((cond) => (
              <button
                type='button'
                key={cond}
                onClick={() => onConditionChange(cond)}
                className={`filter-pill ${selectedCondition === cond ? 'active-mint' : ''}`}
              >
                {cond}
              </button>
            ))}
          </div>
        </FilterAccordion>
      )}
    </aside>
  );
}
