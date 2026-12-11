
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CarFront,
  Bike,
  Smartphone,
  Laptop,
  House,
  Sofa,
  Shirt,
  PawPrint,
  Briefcase,
  Trophy,
  Wrench,
  Building2,
  ArrowUpRight,
} from 'lucide-react';

import API from '@/lib/api';
import GlowEffect from './glowEffect';

const icons = {
  vehicles: CarFront,
  cars: CarFront,
  bikes: Bike,
  mobiles: Smartphone,
  electronics: Laptop,
  properties: House,
  'home-furniture': Sofa,
  furniture: Sofa,
  fashion: Shirt,
  pets: PawPrint,
  jobs: Briefcase,
  'sports-hobbies': Trophy,
  sports: Trophy,
  services: Wrench,
  commercial: Building2,
};

const accents = [
  '#7c5cff',
  '#ff4fa3',
  '#ffb547',
  '#3df2c0',
];

export default function CategorySection({ initialCategories = [] }) {
  const [categories, setCategories] = useState(initialCategories);
  const [loading, setLoading] = useState(initialCategories.length === 0);
  const [error, setError] = useState('');

  const fetchCategories = async () => {
    try {
      if (categories.length === 0) setLoading(true);
      setError('');
      const response = await API.get('/api/categories');

      if (response.data.success) {
        setCategories(response.data.categories);
      }
    } catch (err) {
      console.error('Failed to fetch categories:', err);
      if (categories.length === 0) {
        setError('Unable to load categories. Please make sure the backend server is running.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  return (
    <section className="category-section" aria-labelledby="category-heading">
      <div className="container">

        <div className="section-header">
          <div>
            <p className="section-tag">EXPLORE EVERYTHING</p>
            <h2 id="category-heading" className="section-title">
              Find your <span className="gradient-text">category.</span>
            </h2>
          </div>

          <Link href="/explore" className="view-all-link">
            <span>All Categories</span>
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="category-grid">
          {loading ? (
            <p>Loading categories...</p>
          ) : error ? (
            <div style={{ gridColumn: '1 / -1' }}>
              <p style={{ color: 'var(--muted)', marginBottom: '10px' }}>{error}</p>
              <button type="button" className="btn-secondary" onClick={fetchCategories}>
                Retry
              </button>
            </div>
          ) : categories.length === 0 ? (
            <p>No categories available.</p>
          ) : (
            categories.map((cat, index) => {
              const Icon = icons[cat.slug] || Building2;
              const accent = accents[index % accents.length];

              return (
                <GlowEffect
                  key={cat.id}
                  className="category-card-wrapper"
                >
                  <Link
                    href={`/explore?category=${cat.slug}`}
                    className="card category-card"
                    style={{ '--accent-color': accent }}
                  >
                    <div className="category-icon-box">
                      <Icon size={24} className="cat-icon" />
                    </div>

                    <div className="category-meta">
                      <h3 className="category-name">{cat.name}</h3>
                      <p className="category-count">
                        {typeof cat._count?.listings === 'number'
                          ? `${cat._count.listings} ${cat._count.listings === 1 ? 'ad' : 'ads'}`
                          : 'Explore listings'}
                      </p>
                    </div>

                    <ArrowUpRight
                      size={16}
                      className="category-arrow"
                    />
                  </Link>
                </GlowEffect>
              );
            })
          )}
        </div>

      </div>
    </section>
  );
}
