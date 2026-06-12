import { Business } from '../types';
import { Building2, Globe, XCircle, Zap, Star } from 'lucide-react';

interface Props {
  businesses: Business[];
}

export default function StatsStrip({ businesses }: Props) {
  if (businesses.length === 0) return null;

  const withWebsite = businesses.filter(b => !!b.website).length;
  const noWebsite = businesses.filter(b => !b.website).length;
  const hotLeads = businesses.filter(b => (b.leadScore || 0) >= 70).length;
  const ratings = businesses.filter(b => b.rating !== undefined);
  const avgRating = ratings.length > 0
    ? (ratings.reduce((s, b) => s + b.rating!, 0) / ratings.length).toFixed(1)
    : null;

  const items = [
    { icon: <Building2 className="w-3.5 h-3.5" />, value: businesses.length, label: 'Total', color: 'text-blue-400' },
    { icon: <XCircle className="w-3.5 h-3.5" />, value: noWebsite, label: 'No Website', color: 'text-red-400' },
    { icon: <Globe className="w-3.5 h-3.5" />, value: withWebsite, label: 'Has Website', color: 'text-green-400' },
    { icon: <Zap className="w-3.5 h-3.5" />, value: hotLeads, label: 'Hot Leads', color: 'text-orange-400' },
    ...(avgRating ? [{ icon: <Star className="w-3.5 h-3.5" />, value: avgRating, label: 'Avg Rating', color: 'text-yellow-400' }] : []),
  ];

  return (
    <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 mb-4">
      {items.slice(0, 5).map(({ icon, value, label, color }) => (
        <div key={label} className="bg-gray-900/60 border border-gray-700/40 rounded-xl px-3 py-2.5 text-center">
          <div className={`flex items-center justify-center gap-1 mb-1 ${color}`}>
            {icon}
          </div>
          <div className={`text-lg font-black leading-none ${color}`}>{value}</div>
          <div className="text-gray-600 text-[10px] font-medium mt-0.5">{label}</div>
        </div>
      ))}
    </div>
  );
}
