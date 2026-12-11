import { Package, CheckCircle, MessageCircle, Heart } from 'lucide-react';

export default function DashboardStats({ statsData, isSeller }) {
  const stats = [
    {
      label: 'Active Ads',
      value: String(statsData?.activeAdsCount ?? statsData?.activeAds ?? 0),
      icon: Package,
      color: 'var(--mint)',
    },
    {
      label: 'Sold Ads',
      value: String(statsData?.soldAdsCount ?? statsData?.soldAds ?? 0),
      icon: CheckCircle,
      color: 'var(--violet)',
    },
    {
      label: 'Messages & Inquiries',
      value: String(statsData?.messagesCount ?? statsData?.conversationsCount ?? 0),
      icon: MessageCircle,
      color: 'var(--amber)',
    },
    {
      label: 'Saved Ads',
      value: String(statsData?.favoritesCount ?? statsData?.wishlistCount ?? 0),
      icon: Heart,
      color: 'var(--pink)',
    },
  ];

  return (
    <div className="dash-stats-grid">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div key={stat.label} className="dash-stat-card">
            <div className="dash-stat-top">
              <span className="dash-stat-label">{stat.label}</span>
              <Icon size={20} style={{ color: stat.color }} />
            </div>
            <div className="dash-stat-val">{stat.value}</div>
          </div>
        );
      })}
    </div>
  );
}
