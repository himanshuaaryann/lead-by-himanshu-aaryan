import { useState, useRef, useEffect } from 'react';
import { Search, Loader2, History, X, Sparkles } from 'lucide-react';

interface Props {
  onSearch: (query: string) => void;
  isLoading: boolean;
  searchHistory: string[];
  onClearHistory: () => void;
}

const SUGGESTIONS = [
  'Property Dealers in Mumbai',
  'Gold Jewelry Shops in London',
  'Dentists in New York',
  'Restaurants in Ambala',
  'Car Dealers in Pathankot',
  'Hotels in Dubai',
  'IT Companies in Bangalore',
  'Bakeries in Paris',
  'Lawyers in Toronto',
  'Gyms in Sydney',
  'Plumbers in Chicago',
  'Real Estate Agents in Singapore',
];

export default function SearchBar({ onSearch, isLoading, searchHistory, onClearHistory }: Props) {
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filteredSuggestions = query.length > 0
    ? SUGGESTIONS.filter(s => s.toLowerCase().includes(query.toLowerCase())).slice(0, 4)
    : [];

  const showHistory = query.length === 0 && searchHistory.length > 0;
  const showSuggestions = filteredSuggestions.length > 0;
  const shouldShowDropdown = showDropdown && (showHistory || showSuggestions || query.length === 0);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        !inputRef.current?.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (q?: string) => {
    const searchQuery = q || query;
    if (searchQuery.trim()) {
      onSearch(searchQuery.trim());
      setShowDropdown(false);
      setQuery(searchQuery);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
    if (e.key === 'Escape') setShowDropdown(false);
  };

  const displayItems = showHistory
    ? searchHistory.slice(0, 5).map(h => ({ label: h, isHistory: true }))
    : showSuggestions
    ? filteredSuggestions.map(s => ({ label: s, isHistory: false }))
    : SUGGESTIONS.slice(0, 5).map(s => ({ label: s, isHistory: false }));

  return (
    <div className="relative w-full max-w-4xl mx-auto">
      {/* Main Search Input */}
      <div className="relative group">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-2xl blur-xl group-focus-within:opacity-100 opacity-60 transition-opacity" />
        <div className="relative flex items-center bg-gray-900/90 border border-gray-700 group-focus-within:border-blue-500/60 rounded-2xl shadow-2xl transition-all">
          <div className="pl-5 pr-3">
            {isLoading ? (
              <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
            ) : (
              <Search className="w-5 h-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
            )}
          </div>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => { setQuery(e.target.value); setShowDropdown(true); }}
            onFocus={() => setShowDropdown(true)}
            onKeyDown={handleKeyDown}
            placeholder='Search e.g. "Dentists in New York" or "Gold Shops in London"'
            className="flex-1 bg-transparent py-4 px-2 text-white placeholder-gray-500 focus:outline-none text-base"
          />
          {query && (
            <button
              onClick={() => { setQuery(''); inputRef.current?.focus(); }}
              className="px-3 py-2 text-gray-500 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => handleSearch()}
            disabled={isLoading || !query.trim()}
            className="m-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:text-gray-500 text-white rounded-xl font-semibold transition-all flex items-center gap-2 whitespace-nowrap"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="hidden sm:inline">Searching...</span>
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span className="hidden sm:inline">Find Leads</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Dropdown */}
      {shouldShowDropdown && displayItems.length > 0 && (
        <div
          ref={dropdownRef}
          className="absolute top-full mt-2 left-0 right-0 bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl z-50 overflow-hidden"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
            <span className="text-gray-500 text-xs font-medium flex items-center gap-1.5">
              {showHistory ? (
                <><History className="w-3.5 h-3.5" /> Recent Searches</>
              ) : (
                <><Sparkles className="w-3.5 h-3.5" /> Search Ideas</>
              )}
            </span>
            {showHistory && (
              <button
                onClick={onClearHistory}
                className="text-gray-600 hover:text-gray-400 text-xs transition-colors"
              >
                Clear all
              </button>
            )}
          </div>
          <div className="py-2">
            {displayItems.map((item, i) => (
              <button
                key={i}
                onClick={() => handleSearch(item.label)}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-800 transition-colors text-left group"
              >
                {item.isHistory ? (
                  <History className="w-4 h-4 text-gray-600 group-hover:text-gray-400 flex-shrink-0" />
                ) : (
                  <Search className="w-4 h-4 text-gray-600 group-hover:text-blue-400 flex-shrink-0" />
                )}
                <span className="text-gray-300 group-hover:text-white text-sm transition-colors">
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
