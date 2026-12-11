'use client';

import Link from 'next/link';
import { ArrowLeft, Plus } from 'lucide-react';

export default function MyAdsHeader({ activeTab, onTabChange, tabs }) {
  return (
    <div className="myads-header">
      <Link href="/dashboard" className="myads-back-link">
        <ArrowLeft size={16} />
        <span>Back to Dashboard</span>
      </Link>

      <div className="myads-header-row">
        <div>
          <p className="dash-tag">MY ACCOUNT</p>
          <h1 className="dash-title">My Ads</h1>
          <p className="dash-subtitle">Manage all your advertisements in one place.</p>
        </div>

        <Link href="/sell" className="myads-post-btn">
          <Plus size={18} />
          <span>Post New Ad</span>
        </Link>
      </div>

      <div className="myads-tabs">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => onTabChange(tab)}
            className={`myads-tab-btn ${activeTab === tab ? 'active' : ''}`}
          >
            {tab}
          </button>
        ))}
      </div>
    </div>
  );
}
