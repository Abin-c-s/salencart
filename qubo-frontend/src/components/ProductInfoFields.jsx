
'use client';

import { useEffect, useState } from 'react';
import API from '@/lib/api';

export default function ProductInfoFields({ form, onChange }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await API.get('/api/categories');

        if (response.data.success) {
          setCategories(response.data.categories);
        }
      } catch (error) {
        console.error('Failed to load categories:', error);
        alert('Unable to load categories. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return (
    <section className='form-card'>
      <h2 className='form-card-title'>Product Information</h2>

      <div className='form-group'>
        <label htmlFor='ad-title' className='form-label'>
          Ad Title <span>*</span>
        </label>
        <input
          id='ad-title'
          required
          name='title'
          value={form.title}
          onChange={onChange}
          placeholder='e.g. iPhone 15 Pro Max 256GB'
          maxLength={100}
          className='form-input'
        />
      </div>

      <div className='form-group'>
        <label htmlFor='ad-desc' className='form-label'>
          Description <span>*</span>
        </label>
        <textarea
          id='ad-desc'
          required
          name='description'
          value={form.description}
          onChange={onChange}
          placeholder='Describe your product, its features, age and condition...'
          rows={4}
          maxLength={2000}
          className='form-textarea'
        />
      </div>

      <div className='form-group'>
        <label htmlFor='ad-category' className='form-label'>
          Category <span>*</span>
        </label>
        <select
          id='ad-category'
          required
          name='categoryId'
          value={form.categoryId || ''}
          onChange={onChange}
          className='form-select'
        >
          <option value=''>
            {loading ? 'Loading categories...' : 'Select Category'}
          </option>

          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}
