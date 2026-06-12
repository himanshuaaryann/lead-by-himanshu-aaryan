import { Business } from '../types';
import {
  X, Globe, Phone, MapPin, Star, MessageSquare, ExternalLink,
  Mail, Building2, Navigation, Copy, CheckCircle, Zap, Tag,
  Clock, Hash
} from 'lucide-react';
import { useState } from 'react';
import { getLeadScoreColor, getLeadScoreBg, getLeadScoreLabel } from '../utils/leadScore';

interface Props {
  business: Business;
  onClose: () => void;
}

function InfoRow({ icon, label, value, href, copyable }: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href?: string;
  copyable?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-start gap-3 py-3 border-b border-gray-800/60 last:border-0">
      <div className="w-8 h-8 bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
        <span className="text-blue-400 w-4 h-4">{icon}</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-gray-500 text-xs font-medium mb-0.5">{label}</div>
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:text-blue-300 text-sm break-all transition-colors flex items-center gap-1 group"
          >
            <span className="truncate">{value}</span>
            <ExternalLink className="w-3 h-3 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
          </a>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-gray-200 text-sm break-all">{value}</span>
            {copyable && (
              <button
                onClick={handleCopy}
                className="flex-shrink-0 p-1 hover:bg-gray-700 rounded transition-colors"
                title="Copy"
              >
                {copied ? (
                  <CheckCircle className="w-3.5 h-3.5 text-green-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-gray-500 hover:text-gray-300" />
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function StarRating({ rating, count }: { rating: number; count?: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex">
        {[1, 2, 3, 4, 5].map(s => (
          <Star
            key={s}
            className={`w-4 h-4 ${s <= Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-700'}`}
          />
        ))}
      </div>
      <span className="text-yellow-400 font-bold">{rating.toFixed(1)}</span>
      {count !== undefined && (
        <span className="text-gray-500 text-sm">({count.toLocaleString()} reviews)</span>
      )}
    </div>
  );
}

function LeadScoreBar({ score }: { score: number }) {
  const color = score >= 80 ? 'bg-red-500' : score >= 60 ? 'bg-orange-500' : score >= 40 ? 'bg-yellow-500' : 'bg-green-500';
  return (
    <div className="w-full bg-gray-800 rounded-full h-2">
      <div
        className={`${color} h-2 rounded-full transition-all duration-700`}
        style={{ width: `${score}%` }}
      />
    </div>
  );
}

export default function BusinessDetailPanel({ business, onClose }: Props) {
  const score = business.leadScore ?? 0;
  const scoreColor = getLeadScoreColor(score);
  const scoreBg = getLeadScoreBg(score);
  const scoreLabel = getLeadScoreLabel(score);

  // Score breakdown
  const scoreBreakdown = [
    { label: 'No Website', points: !business.website ? 35 : 0, max: 35 },
    { label: 'Low Rating', points: business.rating ? (business.rating < 2 ? 20 : business.rating < 3 ? 15 : business.rating < 3.5 ? 10 : business.rating < 4 ? 5 : 0) : 10, max: 20 },
    { label: 'High Reviews (Proof of Demand)', points: !business.website && business.reviewCount ? Math.min(20, Math.floor(business.reviewCount / 25)) : 0, max: 20 },
    { label: 'No Phone', points: !business.phone ? 10 : 0, max: 10 },
    { label: 'No Email', points: !business.email ? 5 : 0, max: 5 },
    { label: 'No Social Media', points: !business.socialMedia ? 5 : 0, max: 5 },
  ];

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-end" onClick={onClose}>
      <div
        className="w-full max-w-lg h-full bg-gray-950 border-l border-gray-700 overflow-y-auto shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-gray-950/95 backdrop-blur border-b border-gray-800 p-5 z-10">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <Building2 className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h2 className="text-white font-bold text-base leading-tight">{business.name}</h2>
                {business.category && (
                  <p className="text-gray-400 text-xs mt-0.5">{business.category}</p>
                )}
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-800 rounded-xl transition-colors flex-shrink-0"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-5">
          {/* Lead Score Section */}
          <div className={`rounded-2xl border p-4 ${scoreBg}`}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Zap className={`w-5 h-5 ${scoreColor}`} />
                <span className="text-white font-bold">Lead Opportunity Score</span>
              </div>
              <div className="text-right">
                <span className={`text-3xl font-black ${scoreColor}`}>{score}</span>
                <span className="text-gray-500 text-sm">/100</span>
              </div>
            </div>
            <LeadScoreBar score={score} />
            <div className={`text-sm font-semibold mt-2 ${scoreColor}`}>{scoreLabel}</div>

            {/* Score breakdown */}
            <div className="mt-4 space-y-2">
              <div className="text-gray-500 text-xs font-medium">Score Breakdown</div>
              {scoreBreakdown.map(({ label, points, max }) => points > 0 && (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-gray-400 text-xs">{label}</span>
                  <span className={`text-xs font-bold ${points > 0 ? 'text-orange-400' : 'text-gray-600'}`}>
                    +{points}/{max}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Rating & Reviews */}
          {business.rating !== undefined && (
            <div className="bg-gray-900/60 rounded-2xl p-4 border border-gray-800">
              <div className="flex items-center gap-2 mb-3">
                <Star className="w-4 h-4 text-yellow-400" />
                <span className="text-gray-300 font-medium text-sm">Rating & Reviews</span>
              </div>
              <StarRating rating={business.rating} count={business.reviewCount} />
              {business.reviewCount !== undefined && (
                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                    <span>Review Volume</span>
                    <span>{business.reviewCount} reviews</span>
                  </div>
                  <div className="w-full bg-gray-800 rounded-full h-1.5">
                    <div
                      className="bg-yellow-500 h-1.5 rounded-full"
                      style={{ width: `${Math.min(100, (business.reviewCount / 500) * 100)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Status Badges */}
          <div className="flex flex-wrap gap-2">
            {business.website ? (
              <span className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500/10 border border-green-500/30 text-green-400 rounded-xl text-xs font-medium">
                <Globe className="w-3.5 h-3.5" /> Has Website
              </span>
            ) : (
              <span className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl text-xs font-medium">
                <Globe className="w-3.5 h-3.5" /> No Website
              </span>
            )}
            {business.phone ? (
              <span className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-500/10 border border-blue-500/30 text-blue-400 rounded-xl text-xs font-medium">
                <Phone className="w-3.5 h-3.5" /> Phone Available
              </span>
            ) : (
              <span className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-700/50 border border-gray-700 text-gray-500 rounded-xl text-xs font-medium">
                <Phone className="w-3.5 h-3.5" /> No Phone
              </span>
            )}
            {business.businessStatus && (
              <span className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-800 border border-gray-700 text-gray-400 rounded-xl text-xs font-medium">
                <Clock className="w-3.5 h-3.5" />
                {business.businessStatus.replace(/_/g, ' ')}
              </span>
            )}
          </div>

          {/* Contact Info */}
          <div className="bg-gray-900/60 rounded-2xl border border-gray-800 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-800 bg-gray-800/40">
              <span className="text-gray-300 font-medium text-sm">Contact Information</span>
            </div>
            <div className="px-4">
              {business.phone && (
                <InfoRow
                  icon={<Phone className="w-4 h-4" />}
                  label="Phone Number"
                  value={business.phone}
                  href={`tel:${business.phone}`}
                  copyable
                />
              )}
              {business.email && (
                <InfoRow
                  icon={<Mail className="w-4 h-4" />}
                  label="Email Address"
                  value={business.email}
                  href={`mailto:${business.email}`}
                  copyable
                />
              )}
              {business.website && (
                <InfoRow
                  icon={<Globe className="w-4 h-4" />}
                  label="Website"
                  value={business.website}
                  href={business.website}
                />
              )}
              {business.googleMapsUrl && (
                <InfoRow
                  icon={<MapPin className="w-4 h-4" />}
                  label="Google Maps"
                  value="Open in Google Maps"
                  href={business.googleMapsUrl}
                />
              )}
              {!business.phone && !business.email && !business.website && (
                <div className="py-4 text-center text-gray-600 text-sm">
                  No contact information available
                </div>
              )}
            </div>
          </div>

          {/* Location */}
          <div className="bg-gray-900/60 rounded-2xl border border-gray-800 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-800 bg-gray-800/40">
              <span className="text-gray-300 font-medium text-sm">Location</span>
            </div>
            <div className="px-4">
              {business.address && (
                <InfoRow
                  icon={<MapPin className="w-4 h-4" />}
                  label="Full Address"
                  value={business.address}
                  copyable
                />
              )}
              {business.city && (
                <InfoRow
                  icon={<Building2 className="w-4 h-4" />}
                  label="City"
                  value={business.city}
                />
              )}
              {business.state && (
                <InfoRow
                  icon={<Navigation className="w-4 h-4" />}
                  label="State/Province"
                  value={business.state}
                />
              )}
              {business.country && (
                <InfoRow
                  icon={<Navigation className="w-4 h-4" />}
                  label="Country"
                  value={business.country}
                />
              )}
              {business.postalCode && (
                <InfoRow
                  icon={<Hash className="w-4 h-4" />}
                  label="Postal Code"
                  value={business.postalCode}
                />
              )}
              {business.latitude && business.longitude && (
                <InfoRow
                  icon={<Navigation className="w-4 h-4" />}
                  label="Coordinates"
                  value={`${business.latitude.toFixed(6)}, ${business.longitude.toFixed(6)}`}
                  copyable
                />
              )}
            </div>
          </div>

          {/* Categories */}
          {business.categories && business.categories.length > 0 && (
            <div className="bg-gray-900/60 rounded-2xl border border-gray-800 p-4">
              <div className="flex items-center gap-2 mb-3">
                <Tag className="w-4 h-4 text-purple-400" />
                <span className="text-gray-300 font-medium text-sm">Business Categories</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {business.categories.slice(0, 8).map((cat, i) => (
                  <span key={i} className="px-2.5 py-1 bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs rounded-lg capitalize">
                    {cat}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Social Media */}
          {business.socialMedia && Object.values(business.socialMedia).some(Boolean) && (
            <div className="bg-gray-900/60 rounded-2xl border border-gray-800 p-4">
              <div className="flex items-center gap-2 mb-3">
                <MessageSquare className="w-4 h-4 text-blue-400" />
                <span className="text-gray-300 font-medium text-sm">Social Media</span>
              </div>
              <div className="flex gap-3">
                {business.socialMedia.facebook && (
                  <a href={business.socialMedia.facebook} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600/40 border border-blue-600/30 rounded-xl text-blue-400 text-xs font-medium transition-colors">
                    Facebook
                  </a>
                )}
                {business.socialMedia.instagram && (
                  <a href={business.socialMedia.instagram} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 bg-pink-600/20 hover:bg-pink-600/40 border border-pink-600/30 rounded-xl text-pink-400 text-xs font-medium transition-colors">
                    Instagram
                  </a>
                )}
                {business.socialMedia.twitter && (
                  <a href={business.socialMedia.twitter} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 bg-sky-600/20 hover:bg-sky-600/40 border border-sky-600/30 rounded-xl text-sky-400 text-xs font-medium transition-colors">
                    Twitter
                  </a>
                )}
                {business.socialMedia.linkedin && (
                  <a href={business.socialMedia.linkedin} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 bg-blue-700/20 hover:bg-blue-700/40 border border-blue-700/30 rounded-xl text-blue-500 text-xs font-medium transition-colors">
                    LinkedIn
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Maps Embed */}
          {business.googleMapsUrl && (
            <a
              href={business.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/30 text-orange-400 rounded-xl transition-colors font-medium text-sm"
            >
              <MapPin className="w-4 h-4" />
              Open in Google Maps
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
