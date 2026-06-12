import { DashboardStats } from '../types';
import {
  Building2, Globe, XCircle, Star, Download,
  Phone, Zap, TrendingUp, MapPin
} from 'lucide-react';

interface Props {
  stats: DashboardStats;
  searchHistory: string[];
}

function StatCard({
  icon, label, value, sub, color = 'blue', trend
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sub?: string;
  color?: string;
  trend?: string;
}) {
  const colorMap: Record<string, string> = {
    blue: 'bg-blue-500/10 border-blue-500/20 text-blue-400',
    green: 'bg-green-500/10 border-green-500/20 text-green-400',
    red: 'bg-red-500/10 border-red-500/20 text-red-400',
    yellow: 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400',
    purple: 'bg-purple-500/10 border-purple-500/20 text-purple-400',
    orange: 'bg-orange-500/10 border-orange-500/20 text-orange-400',
  };

  return (
    <div className={`bg-gray-900/60 border rounded-2xl p-4 ${colorMap[color].split(' ')[1]}`}>
      <div className="flex items-center justify-between mb-3">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${colorMap[color].split(' ')[0]}`}>
          <span className={colorMap[color].split(' ')[2]}>{icon}</span>
        </div>
        {trend && (
          <span className="text-green-400 text-xs font-medium flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            {trend}
          </span>
        )}
      </div>
      <div className={`text-2xl font-black mb-0.5 ${colorMap[color].split(' ')[2]}`}>
        {typeof value === 'number' ? value.toLocaleString() : value}
      </div>
      <div className="text-gray-400 text-xs font-medium">{label}</div>
      {sub && <div className="text-gray-600 text-xs mt-0.5">{sub}</div>}
    </div>
  );
}

export default function Dashboard({ stats, searchHistory }: Props) {
  const websitePct = stats.totalBusinesses > 0
    ? Math.round((stats.withWebsite / stats.totalBusinesses) * 100)
    : 0;
  const noWebsitePct = 100 - websitePct;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-white font-bold text-xl mb-1">Dashboard</h2>
        <p className="text-gray-400 text-sm">Overview of your lead generation session</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          icon={<Building2 className="w-4 h-4" />}
          label="Total Found"
          value={stats.totalBusinesses}
          color="blue"
        />
        <StatCard
          icon={<XCircle className="w-4 h-4" />}
          label="No Website"
          value={stats.withoutWebsite}
          sub={`${noWebsitePct}% of results`}
          color="red"
        />
        <StatCard
          icon={<Globe className="w-4 h-4" />}
          label="Has Website"
          value={stats.withWebsite}
          sub={`${websitePct}% of results`}
          color="green"
        />
        <StatCard
          icon={<Star className="w-4 h-4" />}
          label="Avg Rating"
          value={stats.avgRating > 0 ? stats.avgRating.toFixed(1) : 'N/A'}
          color="yellow"
        />
        <StatCard
          icon={<Phone className="w-4 h-4" />}
          label="With Phone"
          value={stats.withPhone}
          color="blue"
        />
        <StatCard
          icon={<Zap className="w-4 h-4" />}
          label="Hot Leads (70+)"
          value={stats.highLeadScore}
          color="orange"
        />
      </div>

      {/* Website Presence Bar */}
      {stats.totalBusinesses > 0 && (
        <div className="bg-gray-900/60 border border-gray-700/60 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-gray-300 font-medium text-sm">Website Presence</span>
            <span className="text-gray-500 text-xs">{stats.totalBusinesses} businesses</span>
          </div>
          <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden flex">
            <div
              className="bg-green-500 h-full transition-all duration-700"
              style={{ width: `${websitePct}%` }}
              title={`${websitePct}% have website`}
            />
            <div
              className="bg-red-500 h-full transition-all duration-700"
              style={{ width: `${noWebsitePct}%` }}
              title={`${noWebsitePct}% no website`}
            />
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-green-400 text-xs">Has Website: {websitePct}%</span>
            <span className="text-red-400 text-xs">No Website: {noWebsitePct}%</span>
          </div>
        </div>
      )}

      {/* Top Cities */}
      {stats.topCities.length > 0 && (
        <div className="bg-gray-900/60 border border-gray-700/60 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <MapPin className="w-4 h-4 text-blue-400" />
            <span className="text-gray-300 font-medium text-sm">Top Cities</span>
          </div>
          <div className="space-y-2">
            {stats.topCities.map(({ city, count }) => (
              <div key={city} className="flex items-center justify-between">
                <span className="text-gray-400 text-sm">{city}</span>
                <div className="flex items-center gap-2">
                  <div className="w-20 bg-gray-800 rounded-full h-1.5">
                    <div
                      className="bg-blue-500 h-1.5 rounded-full"
                      style={{ width: `${(count / (stats.topCities[0]?.count || 1)) * 100}%` }}
                    />
                  </div>
                  <span className="text-blue-400 text-xs font-medium w-6 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search History */}
      {searchHistory.length > 0 && (
        <div className="bg-gray-900/60 border border-gray-700/60 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Download className="w-4 h-4 text-purple-400" />
            <span className="text-gray-300 font-medium text-sm">Recent Searches</span>
          </div>
          <div className="space-y-1.5">
            {searchHistory.slice(0, 5).map((q, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <span className="w-4 h-4 bg-purple-500/20 text-purple-400 text-xs rounded flex items-center justify-center flex-shrink-0">
                  {i + 1}
                </span>
                <span className="text-gray-400 truncate">{q}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lead Tips */}
      <div className="bg-gradient-to-br from-blue-900/30 to-purple-900/30 border border-blue-500/20 rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Zap className="w-4 h-4 text-yellow-400" />
          <span className="text-white font-semibold text-sm">Lead Gen Tips</span>
        </div>
        <div className="space-y-2 text-xs text-gray-400">
          <p>🎯 <strong className="text-gray-300">No Website + 50+ Reviews</strong> = Perfect website client</p>
          <p>📞 <strong className="text-gray-300">Phone + No Website</strong> = Easy to reach prospect</p>
          <p>⭐ <strong className="text-gray-300">Low Rating</strong> = Needs reputation management</p>
          <p>📊 <strong className="text-gray-300">Sort by Lead Score</strong> to prioritize best leads</p>
        </div>
      </div>
    </div>
  );
}
