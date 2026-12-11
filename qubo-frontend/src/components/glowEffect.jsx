'use client';

import { useState } from 'react';

export default function GlowEffect({ children, className = '' }) {
  const [position, setPosition] = useState({ x: -100, y: -100, opacity: 0 });

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      opacity: 1,
    });
  };

  const handlePointerLeave = () => {
    setPosition((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`glow-wrapper ${className}`}
      style={{ position: 'relative', overflow: 'hidden' }}
    >
      <div
        className='glow-spotlight'
        style={{
          position: 'absolute',
          pointerEvents: 'none',
          inset: 0,
          opacity: position.opacity,
          transition: 'opacity 0.25s ease',
          background: `radial-gradient(400px circle at ${position.x}px ${position.y}px, rgba(124, 92, 255, 0.18), transparent 75%)`,
          zIndex: 1,
        }}
      />
      <div style={{ position: 'relative', zIndex: 2 }}>{children}</div>
    </div>
  );
}
