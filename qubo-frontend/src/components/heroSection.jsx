'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, MapPin, ChevronLeft, ChevronRight, ArrowRight, Sparkles } from 'lucide-react';
import { heroSlides } from '@/lib/data';

export default function HeroSection() {
  const router = useRouter();
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('');

  const slide = heroSlides[current];

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => setCurrent((p) => (p + 1) % heroSlides.length), 6000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('search', query.trim());
    if (city.trim()) params.set('city', city.trim());
    router.push(`/explore?${params.toString()}`);
  };

  const l1Words = slide.line1 ? slide.line1.split(' ') : slide.headline.split(' ').slice(0, Math.ceil(slide.headline.split(' ').length / 2));
  const l2Words = slide.line2 ? slide.line2.split(' ') : slide.headline.split(' ').slice(Math.ceil(slide.headline.split(' ').length / 2));

  return (
    <section className='hero hero-section' onMouseEnter={() => setIsPaused(true)} onMouseLeave={() => setIsPaused(false)}>
      {heroSlides.map((s, idx) => (
        <div
          key={s.id}
          className={idx === current ? 'hero-bg active' : 'hero-bg'}
          style={{ backgroundImage: `url(${s.image})` }}
        />
      ))}

      <div className='container hero-container'>
        <div className='hero-content'>
          <div className='hero-badge-row'>
            <span className='hero-badge' style={{ borderColor: slide.accent, color: slide.accent }}>
              <Sparkles size={13} />
              <span>{slide.badge}</span>
            </span>
            <span className='hero-counter'>0{current + 1} <span>/</span> 0{heroSlides.length}</span>
          </div>

          <h1 key={`title-${current}`} className='hero-title'>
            <span className='line'>
              {l1Words.map((w, i) => (<span key={i} className='word' style={{ '--i': i }}>{w}&nbsp;</span>))}
            </span>
            <span className='line line-gradient'>
              {l2Words.map((w, i) => (<span key={i} className='word' style={{ '--i': l1Words.length + i }}>{w}&nbsp;</span>))}
            </span>
          </h1>
          <p key={`sub-${current}`} className='hero-subtitle'>{slide.sub}</p>

          <form onSubmit={handleSearch} className='glass-search-bar'>
            <div className='search-input-group'>
              <Search size={18} className='search-icon' />
              <input
                type='text' placeholder='Search cars, mobiles, laptops...'
                value={query} onChange={(e) => setQuery(e.target.value)} aria-label='Search marketplace'
              />
            </div>
            <div className='search-divider' />
            <div className='search-input-group location-group'>
              <MapPin size={18} className='search-icon' />
              <input
                type='text' placeholder='City / Location'
                value={city} onChange={(e) => setCity(e.target.value)} aria-label='City location'
              />
            </div>
            <button type='submit' className='btn-primary search-btn'>
              <span>Explore</span>
              <ArrowRight size={16} />
            </button>
          </form>

          <div className='hero-nav-row'>
            <div className='hero-dots'>
              {heroSlides.map((s, idx) => (
                <button
                  key={s.id} type='button' onClick={() => setCurrent(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`dot-btn ${current === idx ? 'dot-active' : ''}`}
                />
              ))}
            </div>

            <div className='hero-arrows'>
              <button type='button' onClick={() => setCurrent((p) => (p - 1 + heroSlides.length) % heroSlides.length)} aria-label='Previous slide' className='arrow-btn'>
                <ChevronLeft size={18} />
              </button>
              <button type='button' onClick={() => setCurrent((p) => (p + 1) % heroSlides.length)} aria-label='Next slide' className='arrow-btn'>
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
