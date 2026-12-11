import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function SellHeader() {
  return (
    <>
      <Link href='/' className='back-nav-btn'>
        <ArrowLeft size={16} />
        <span>Back to Home</span>
      </Link>
      <div className='sell-header'>
        <p className='sell-tag'>SELL ON QUBO</p>
        <h1 className='sell-title'>Post Your Ad</h1>
        <p className='sell-subtitle'>Reach thousands of buyers across India. Sell fast and safe.</p>
      </div>
    </>
  );
}

