/* eslint-disable @next/next/no-img-element */
'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Image as ImageIcon, Maximize2, X } from 'lucide-react';

export default function ProductGallery({ images = [], title = 'Product' }) {
  const [active, setActive] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const valid = images.filter(Boolean);

  if (!valid.length) {
    return (
      <div className='gallery-main' style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: 'var(--muted)' }}>
          <ImageIcon size={42} style={{ margin: '0 auto 12px' }} />
          <p>No images available</p>
        </div>
      </div>
    );
  }

  const changeImage = (dir) => {
    setActive((curr) => (curr + dir + valid.length) % valid.length);
  };

  return (
    <div className='gallery-container'>
      <div className='gallery-main'>
        <img
          src={valid[active]}
          alt={title}
          className='gallery-img'
          style={{ cursor: 'zoom-in' }}
          onClick={() => setZoomOpen(true)}
        />

        <button
          type='button'
          className='gallery-zoom-btn'
          onClick={() => setZoomOpen(true)}
          aria-label='Zoom image'
          title='View full image'
        >
          <Maximize2 size={16} />
        </button>

        {valid.length > 1 && (
          <>
            <button type='button' onClick={() => changeImage(-1)} aria-label='Previous' className='gallery-btn prev'>
              <ChevronLeft size={20} />
            </button>
            <button type='button' onClick={() => changeImage(1)} aria-label='Next' className='gallery-btn next'>
              <ChevronRight size={20} />
            </button>
          </>
        )}
      </div>

      {valid.length > 1 && (
        <div className='gallery-thumbs'>
          {valid.map((img, i) => (
            <button
              key={i}
              type='button'
              onClick={() => setActive(i)}
              className={`gallery-thumb-btn ${active === i ? 'active' : ''}`}
            >
              <img src={img} alt={`${title} ${i + 1}`} className='gallery-thumb-img' />
            </button>
          ))}
        </div>
      )}

      {zoomOpen && (
        <div className='gallery-lightbox' onClick={() => setZoomOpen(false)}>
          <button
            type='button'
            className='lightbox-close'
            onClick={() => setZoomOpen(false)}
            aria-label='Close zoom'
          >
            <X size={24} />
          </button>

          <div className='lightbox-content' onClick={(e) => e.stopPropagation()}>
            <img src={valid[active]} alt={title} className='lightbox-img' />
            {valid.length > 1 && (
              <>
                <button type='button' onClick={() => changeImage(-1)} className='gallery-btn prev'>
                  <ChevronLeft size={22} />
                </button>
                <button type='button' onClick={() => changeImage(1)} className='gallery-btn next'>
                  <ChevronRight size={22} />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
