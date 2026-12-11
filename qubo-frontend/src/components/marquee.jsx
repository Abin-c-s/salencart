
import Link from 'next/link';
import { marqueeCategories } from '@/lib/data';

export default function Marquee() {
  const items = [...marqueeCategories, ...marqueeCategories];

  return (
    <section
      className="marquee-section"
      aria-label="Popular Categories Ticker"
    >
      <div className="marquee-track">
        {items.map((item, idx) => (
          <Link
            href={`/explore?category=${item.slug}`}
            key={`${item.slug}-${idx}`}
            className="marquee-item"
          >
            <span className="marquee-dot">✦</span>
            <span>{item.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
