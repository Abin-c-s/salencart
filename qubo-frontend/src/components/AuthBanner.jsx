import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';

export default function AuthBanner() {
  return (
    <div className='auth-banner'>
      <Link href='/' className='auth-brand'>
        QUBO<span className='auth-brand-dot'>.</span>
      </Link>

      <div className='auth-banner-content'>
        <div className='auth-banner-badge'>
          <ShoppingBag size={14} />
          <span>India&apos;s Modern Marketplace</span>
        </div>

        <h1 className='auth-banner-title'>
          Discover deals.
          <br />
          Sell with ease.
        </h1>

        <p className='auth-banner-desc'>
          Your trusted marketplace for cars, mobiles, laptops, properties, and more across Kerala and India.
        </p>
      </div>

      <p className='auth-banner-footer'>
        Safe • Fast • Verified Community
      </p>
    </div>
  );
}
