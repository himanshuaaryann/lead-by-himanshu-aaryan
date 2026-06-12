import { Business } from '../types';
import {
  Globe, Phone, MapPin, Star,
  ExternalLink, Mail, Zap, ChevronRight, Building2
} from 'lucide-react';
import { getLeadScoreColor, getLeadScoreBg, getLeadScoreLabel } from '../utils/leadScore';

interface Props {
  business: Business;
  onClick: () => void;
  index: number;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(s => (
        <Star
          key={s}
          className={`w-3 h-3 ${s <= Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'}`}
        />
      ))}
    </div>
  );
}

export default function BusinessCard({ business, onClick, index }: Props) {
  const score = business.leadScore ?? 0;
  const scoreColor = getLeadScoreColor(score);
  const scoreBg = getLeadScoreBg(score);
  const scoreLabel = getLeadScoreLabel(score);

  return (
    <div
      className="group bg-gray-900/70 border border-gray-700/60 hover:border-blue-500/40 rounded-2xl p-5 cursor-pointer transition-all duration-200 hover:shadow-lg hover:shadow-blue-500/10 hover:-translate-y-0.5"
      onClick={onClick}
      style={{ animationDelay: `${index * 30}ms` }}
    >
      {/* Top Row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-start gap-3 min-w-0">
          {/* Icon */}
          <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-blue-500/20 transition-colors">
            <Building2 className="w-5 h-5 text-blue-400" />
          </div>
          <div className="min-w-0">
            <h3 className="text-white font-semibold text-sm leading-tight truncate group-hover:text-blue-300 transition-colors">
              {business.name}
            </h3>
            {business.category && (
              <span className="text-gray-500 text-xs mt-0.5 block truncate">{business.category}</span>
            )}
          </div>
        </div>

        {/* Lead Score Badge */}
        <div className={`flex-shrink-0 px-2.5 py-1 rounded-xl border text-center ${scoreBg}`}>
          <div className={`text-lg font-black leading-none ${scoreColor}`}>{score}</div>
          <div className="text-gray-500 text-[9px] font-medium mt-0.5">{scoreLabel}</div>
        </div>
      </div>

      {/* Rating */}
      {business.rating !== undefined && (
        <div className="flex items-center gap-2 mb-3">
          <StarRating rating={business.rating} />
          <span className="text-yellow-400 text-xs font-semibold">{business.rating.toFixed(1)}</span>
          {business.reviewCount !== undefined && (
            <span className="text-gray-500 text-xs">({business.reviewCount.toLocaleString()} reviews)</span>
          )}
        </div>
      )}

      {/* Info Pills */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {/* Website status */}
        {business.website ? (
          <span className="flex items-center gap-1 px-2 py-0.5 bg-green-500/10 border border-green-500/30 text-green-400 rounded-md text-xs">
            <Globe className="w-3 h-3" />
            Has Website
          </span>
        ) : (
          <span className="flex items-center gap-1 px-2 py-0.5 bg-red-500/10 border border-red-500/30 text-red-400 rounded-md text-xs">
            <Globe className="w-3 h-3" />
            No Website
          </span>
        )}

        {/* Phone status */}
        {business.phone ? (
          <span className="flex items-center gap-1 px-2 py-0.5 bg-blue-500/10 border border-blue-500/30 text-blue-400 rounded-md text-xs">
            <Phone className="w-3 h-3" />
            Has Phone
          </span>
        ) : (
          <span className="flex items-center gap-1 px-2 py-0.5 bg-gray-700/50 border border-gray-600 text-gray-500 rounded-md text-xs">
            <Phone className="w-3 h-3" />
            No Phone
          </span>
        )}

        {/* Email */}
        {business.email && (
          <span className="flex items-center gap-1 px-2 py-0.5 bg-purple-500/10 border border-purple-500/30 text-purple-400 rounded-md text-xs">
            <Mail className="w-3 h-3" />
            Email
          </span>
        )}

        {/* Business status */}
        {business.businessStatus && business.businessStatus !== 'OPERATIONAL' && (
          <span className="flex items-center gap-1 px-2 py-0.5 bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 rounded-md text-xs">
            {business.businessStatus.replace(/_/g, ' ')}
          </span>
        )}
      </div>

      {/* Address */}
      {business.address && (
        <div className="flex items-start gap-1.5 mb-2">
          <MapPin className="w-3.5 h-3.5 text-gray-500 flex-shrink-0 mt-0.5" />
          <span className="text-gray-400 text-xs leading-relaxed line-clamp-2">{business.address}</span>
        </div>
      )}

      {/* Bottom Row */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-800">
        <div className="flex items-center gap-3">
          {business.phone && (
            <a
              href={`tel:${business.phone}`}
              className="text-blue-400 hover:text-blue-300 transition-colors"
              onClick={e => e.stopPropagation()}
              title={business.phone}
            >
              <Phone className="w-3.5 h-3.5" />
            </a>
          )}
          {business.website && (
            <a
              href={business.website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-green-400 hover:text-green-300 transition-colors"
              onClick={e => e.stopPropagation()}
              title={business.website}
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          {business.googleMapsUrl && (
            <a
              href={business.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-orange-400 hover:text-orange-300 transition-colors"
              onClick={e => e.stopPropagation()}
              title="View on Google Maps"
            >
              <MapPin className="w-3.5 h-3.5" />
            </a>
          )}
          {score >= 70 && (
            <div className="flex items-center gap-1 text-orange-400">
              <Zap className="w-3.5 h-3.5 fill-orange-400" />
              <span className="text-xs font-medium">Hot Lead</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-1 text-gray-600 group-hover:text-blue-400 transition-colors">
          <span className="text-xs">Details</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </div>
  );
}
