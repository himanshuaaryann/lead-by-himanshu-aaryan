import { useState } from 'react';
import {
  Filter, Globe, Star, MessageSquare, Phone,
  MapPin, Zap, ChevronDown, ChevronUp, RotateCcw, SortAsc
} from 'lucide-react';
import { SearchFilters } from '../types';

interface Props {
  filters: SearchFilters;
  onChange: (filters: SearchFilters) => void;
  resultCount: number;
  totalCount: number;
}

interface SectionProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

function Section({ title, icon, children, defaultOpen = false }: SectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-gray-800 last:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-800/50 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <span className="text-blue-400">{icon}</span>
          <span className="text-gray-200 text-sm font-medium">{title}</span>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
      </button>
      {open && <div className="px-4 pb-4 space-y-2">{children}</div>}
    </div>
  );
}

function CheckOption({
  label, checked, onChange, color = 'blue'
}: { label: string; checked: boolean; onChange: (v: boolean) => void; color?: string }) {
  const colorClass = color === 'green' ? 'text-green-400' : color === 'red' ? 'text-red-400' : color === 'orange' ? 'text-orange-400' : 'text-blue-400';
  return (
    <label className="flex items-center gap-2.5 cursor-pointer group">
      <div
        className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-all ${
          checked ? `bg-blue-600 border-blue-600` : 'border-gray-600 group-hover:border-gray-400'
        }`}
        onClick={() => onChange(!checked)}
      >
        {checked && <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 12 12"><path d="M10 3L5 8.5 2 5.5l-1 1 4 4 6-7z"/></svg>}
      </div>
      <span className={`text-sm ${checked ? colorClass : 'text-gray-400'} group-hover:text-gray-200 transition-colors`}>
        {label}
      </span>
    </label>
  );
}

export default function FilterPanel({ filters, onChange, resultCount, totalCount }: Props) {
  const update = (partial: Partial<SearchFilters>) => onChange({ ...filters, ...partial });

  const activeCount = Object.entries(filters).filter(([k, v]) => {
    if (k === 'sortBy') return false;
    return v !== undefined && v !== false && v !== '';
  }).length;

  const reset = () => onChange({ sortBy: filters.sortBy });

  return (
    <div className="bg-gray-900/80 border border-gray-700/60 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5 bg-gray-800/60 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-blue-400" />
          <span className="text-white font-semibold text-sm">Filters</span>
          {activeCount > 0 && (
            <span className="bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
              {activeCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-gray-500 text-xs">
            {resultCount} / {totalCount}
          </span>
          {activeCount > 0 && (
            <button
              onClick={reset}
              className="flex items-center gap-1 text-gray-500 hover:text-orange-400 transition-colors text-xs"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Sort By */}
      <div className="border-b border-gray-800 px-4 py-3">
        <div className="flex items-center gap-2 mb-2">
          <SortAsc className="w-4 h-4 text-blue-400" />
          <span className="text-gray-200 text-sm font-medium">Sort By</span>
        </div>
        <select
          value={filters.sortBy || ''}
          onChange={e => update({ sortBy: (e.target.value || undefined) as SearchFilters['sortBy'] })}
          className="w-full bg-gray-800 border border-gray-700 text-gray-300 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
        >
          <option value="">Default Order</option>
          <option value="lead_score_desc">🔥 Lead Score (Highest First)</option>
          <option value="rating_asc">⬇️ Rating (Lowest First)</option>
          <option value="rating_desc">⬆️ Rating (Highest First)</option>
          <option value="reviews_desc">💬 Most Reviews First</option>
          <option value="reviews_asc">💬 Least Reviews First</option>
          <option value="name_asc">🔤 Name (A-Z)</option>
        </select>
      </div>

      {/* Website Filters */}
      <Section title="Website Presence" icon={<Globe className="w-4 h-4" />} defaultOpen>
        <CheckOption
          label="✅ Has Website"
          checked={!!filters.hasWebsite}
          onChange={v => update({ hasWebsite: v || undefined, noWebsite: v ? undefined : filters.noWebsite })}
          color="green"
        />
        <CheckOption
          label="❌ No Website (Best Leads!)"
          checked={!!filters.noWebsite}
          onChange={v => update({ noWebsite: v || undefined, hasWebsite: v ? undefined : filters.hasWebsite })}
          color="red"
        />
      </Section>

      {/* Rating Filters */}
      <Section title="Rating" icon={<Star className="w-4 h-4" />}>
        {[
          { label: 'Rating below 2 ⭐', val: 2 },
          { label: 'Rating below 3 ⭐⭐', val: 3 },
          { label: 'Rating below 4 ⭐⭐⭐', val: 4 },
        ].map(({ label, val }) => (
          <CheckOption
            key={val}
            label={label}
            checked={filters.ratingBelow === val}
            onChange={v => update({ ratingBelow: v ? val : undefined, ratingAbove: undefined })}
            color="orange"
          />
        ))}
        <CheckOption
          label="Rating above 4 ⭐⭐⭐⭐"
          checked={filters.ratingAbove === 4}
          onChange={v => update({ ratingAbove: v ? 4 : undefined, ratingBelow: undefined })}
          color="green"
        />
      </Section>

      {/* Reviews Filters */}
      <Section title="Reviews" icon={<MessageSquare className="w-4 h-4" />}>
        {[10, 50, 100].map(n => (
          <CheckOption
            key={n}
            label={`Less than ${n} reviews`}
            checked={filters.reviewsLessThan === n}
            onChange={v => update({ reviewsLessThan: v ? n : undefined })}
          />
        ))}
      </Section>

      {/* Contact Filters */}
      <Section title="Contact Info" icon={<Phone className="w-4 h-4" />}>
        <CheckOption
          label="📞 Phone Available"
          checked={!!filters.phoneAvailable}
          onChange={v => update({ phoneAvailable: v || undefined, phoneMissing: v ? undefined : filters.phoneMissing })}
          color="green"
        />
        <CheckOption
          label="📵 Phone Missing"
          checked={!!filters.phoneMissing}
          onChange={v => update({ phoneMissing: v || undefined, phoneAvailable: v ? undefined : filters.phoneAvailable })}
          color="red"
        />
        <CheckOption
          label="📧 Email Available"
          checked={!!filters.emailAvailable}
          onChange={v => update({ emailAvailable: v || undefined, emailMissing: v ? undefined : filters.emailMissing })}
          color="green"
        />
        <CheckOption
          label="📭 Email Missing"
          checked={!!filters.emailMissing}
          onChange={v => update({ emailMissing: v || undefined, emailAvailable: v ? undefined : filters.emailAvailable })}
          color="red"
        />
      </Section>

      {/* Location Filters */}
      <Section title="Location" icon={<MapPin className="w-4 h-4" />}>
        <input
          type="text"
          placeholder="Country..."
          value={filters.country || ''}
          onChange={e => update({ country: e.target.value || undefined })}
          className="w-full bg-gray-800 border border-gray-700 text-gray-300 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500 placeholder-gray-600"
        />
        <input
          type="text"
          placeholder="State/Province..."
          value={filters.state || ''}
          onChange={e => update({ state: e.target.value || undefined })}
          className="w-full bg-gray-800 border border-gray-700 text-gray-300 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500 placeholder-gray-600"
        />
        <input
          type="text"
          placeholder="City..."
          value={filters.city || ''}
          onChange={e => update({ city: e.target.value || undefined })}
          className="w-full bg-gray-800 border border-gray-700 text-gray-300 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500 placeholder-gray-600"
        />
        <input
          type="text"
          placeholder="Postal Code..."
          value={filters.postalCode || ''}
          onChange={e => update({ postalCode: e.target.value || undefined })}
          className="w-full bg-gray-800 border border-gray-700 text-gray-300 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500 placeholder-gray-600"
        />
      </Section>

      {/* Lead Opportunity Filters */}
      <Section title="🎯 Lead Opportunities" icon={<Zap className="w-4 h-4" />} defaultOpen>
        <CheckOption
          label="No Website + Rating Below 4"
          checked={!!filters.noWebsiteRatingBelow4}
          onChange={v => update({ noWebsiteRatingBelow4: v || undefined })}
          color="red"
        />
        <CheckOption
          label="No Website + 50+ Reviews"
          checked={!!filters.noWebsiteReviewsAbove50}
          onChange={v => update({ noWebsiteReviewsAbove50: v || undefined })}
          color="red"
        />
        <CheckOption
          label="No Website + Phone Available"
          checked={!!filters.noWebsitePhoneAvailable}
          onChange={v => update({ noWebsitePhoneAvailable: v || undefined })}
          color="orange"
        />
        <CheckOption
          label="Missing Contact Information"
          checked={!!filters.missingContactInfo}
          onChange={v => update({ missingContactInfo: v || undefined })}
          color="orange"
        />
      </Section>
    </div>
  );
}
