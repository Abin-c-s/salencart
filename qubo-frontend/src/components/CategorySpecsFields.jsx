'use client';

import { useEffect, useState } from 'react';
import API from '@/lib/api';
import { categorySpecsConfig } from '@/lib/data';

export default function CategorySpecsFields({ categoryId, specs = {}, onSpecChange }) {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    API.get('/api/categories')
      .then((res) => {
        if (res.data?.success) setCategories(res.data.categories || []);
      })
      .catch(() => {});
  }, []);

  const selectedCategory = categories.find(
    (cat) => String(cat.id) === String(categoryId)
  );
  const fields = selectedCategory ? categorySpecsConfig[selectedCategory.slug] : null;

  if (!fields || fields.length === 0) return null;

  return (
    <section className='form-card'>
      <h2 className='form-card-title'>{selectedCategory.name} Details</h2>

      <div className='form-grid-2'>
        {fields.map((field) => (
          <div className='form-group' key={field.key}>
            <label htmlFor={`spec-${field.key}`} className='form-label'>
              {field.label}
            </label>

            {field.type === 'select' ? (
              <select
                id={`spec-${field.key}`}
                value={specs[field.key] || ''}
                onChange={(e) => onSpecChange(field.key, e.target.value)}
                className='form-select'
              >
                <option value=''>Select {field.label}</option>
                {field.options.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id={`spec-${field.key}`}
                type={field.type || 'text'}
                value={specs[field.key] || ''}
                onChange={(e) => onSpecChange(field.key, e.target.value)}
                placeholder={field.placeholder}
                className='form-input'
              />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
