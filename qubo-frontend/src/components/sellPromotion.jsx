import Link from 'next/link';
import { Plus, CheckCircle2, Shield, Zap } from 'lucide-react';

export default function SellPromotion() {
  return (
    <section className='sell-section'>
      <div className='container'>
        <div className='card sell-banner'>
          <div className='sell-blob blob-1' />
          <div className='sell-blob blob-2' />

          <div className='sell-content'>
            <span className='sell-badge'>SELL ON QUBO</span>

            <h2 className='sell-title'>
              Got Something to Sell?
              <span className='gradient-text block'>Turn It Into Real Cash.</span>
            </h2>

            <p className='sell-subtitle'>
              Post an ad in under 2 minutes. Reach thousands of active buyers across Kerala and India with verified leads and zero hidden fees.
            </p>

            <div className='sell-benefits'>
              <div className='benefit-item'>
                <CheckCircle2 size={16} className='benefit-icon text-mint' />
                <span>100% Free Ads</span>
              </div>
              <div className='benefit-item'>
                <Shield size={16} className='benefit-icon text-violet' />
                <span>Verified Buyers</span>
              </div>
              <div className='benefit-item'>
                <Zap size={16} className='benefit-icon text-amber' />
                <span>Instant Inquiries</span>
              </div>
            </div>

            <Link href='/sell' className='btn-primary sell-cta'>
              <Plus size={18} />
              <span>Post Your Free Ad Now</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
