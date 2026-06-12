import { useState, useCallback, useEffect, useRef } from 'react';
import { Business, SearchFilters, DashboardStats } from './types';
import { searchBusinesses } from './services/placesApi';
import { applyFilters, getDashboardStats } from './utils/filterUtils';
import SearchBar from './components/SearchBar';
import BusinessCard from './components/BusinessCard';
import BusinessDetailPanel from './components/BusinessDetailPanel';
import FilterPanel from './components/FilterPanel';
import Dashboard from './components/Dashboard';
import ExportPanel from './components/ExportPanel';
import ApiKeyModal from './components/ApiKeyModal';
import StatsStrip from './components/StatsStrip';
import {
  LayoutDashboard, List, Download, Key,
  ChevronRight, Loader2, AlertCircle, Zap, Globe,
  MapPin, RefreshCw, ArrowUp, Menu, X as XIcon,
  Building2
} from 'lucide-react';

const LOCAL_KEY = 'leadfinder_api_key';
const HISTORY_KEY = 'leadfinder_history';

type Tab = 'search' | 'dashboard' | 'export';

function EmptyState({ query }: { query: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-20 h-20 bg-gray-800/80 rounded-3xl flex items-center justify-center mb-5 mx-auto">
        <Building2 className="w-10 h-10 text-gray-600" />
      </div>
      <h3 className="text-gray-300 font-bold text-xl mb-2">No Results Found</h3>
      <p className="text-gray-500 text-sm max-w-sm">
        {query
          ? `No businesses matched your search and filters for "${query}". Try adjusting your filters or search term.`
          : 'Your filtered results are empty. Try relaxing your filter criteria.'}
      </p>
    </div>
  );
}

function WelcomeState({ onSearch }: { onSearch: (q: string) => void }) {
  const examples = [
    { emoji: '🏠', query: 'Property Dealers in Mumbai' },
    { emoji: '💍', query: 'Gold Jewelry Shops in London' },
    { emoji: '🦷', query: 'Dentists in New York' },
    { emoji: '🍽️', query: 'Restaurants in Ambala' },
    { emoji: '🚗', query: 'Car Dealers in Pathankot' },
    { emoji: '🏨', query: 'Hotels in Dubai' },
    { emoji: '💻', query: 'IT Companies in Bangalore' },
    { emoji: '⚖️', query: 'Lawyers in Toronto' },
  ];

  return (
    <div className="py-12 text-center">
      <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium px-3 py-1.5 rounded-full mb-6">
        <Zap className="w-3.5 h-3.5" />
        Real Data Only — Powered by Google Places API
      </div>
      <h2 className="text-gray-200 font-bold text-2xl mb-3">
        Discover Local Business Leads Worldwide
      </h2>
      <p className="text-gray-500 text-sm max-w-lg mx-auto mb-10">
        Search any business type in any city. Find businesses without websites, low ratings, or missing contact info — perfect lead-generation opportunities.
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
        {examples.map(({ emoji, query }) => (
          <button
            key={query}
            onClick={() => onSearch(query)}
            className="flex flex-col items-center gap-2 p-4 bg-gray-900/60 hover:bg-gray-800/80 border border-gray-700/60 hover:border-blue-500/40 rounded-2xl transition-all group cursor-pointer"
          >
            <span className="text-2xl">{emoji}</span>
            <span className="text-gray-400 group-hover:text-gray-200 text-xs text-center leading-relaxed transition-colors">
              {query}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-12 grid grid-cols-3 gap-6 max-w-lg mx-auto">
        {[
          { icon: <Globe className="w-5 h-5 text-blue-400" />, label: 'Global Coverage', sub: 'Any city worldwide' },
          { icon: <Zap className="w-5 h-5 text-orange-400" />, label: 'Lead Scoring', sub: 'AI-powered scores' },
          { icon: <Download className="w-5 h-5 text-green-400" />, label: 'Export Leads', sub: 'CSV, Excel, JSON' },
        ].map(({ icon, label, sub }) => (
          <div key={label} className="text-center">
            <div className="w-10 h-10 bg-gray-800 rounded-xl flex items-center justify-center mx-auto mb-2">
              {icon}
            </div>
            <div className="text-gray-300 text-xs font-semibold">{label}</div>
            <div className="text-gray-600 text-xs mt-0.5">{sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [apiKey, setApiKey] = useState<string>(() => localStorage.getItem(LOCAL_KEY) || '');
  const [showApiModal, setShowApiModal] = useState(!localStorage.getItem(LOCAL_KEY));
  const [activeTab, setActiveTab] = useState<Tab>('search');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [query, setQuery] = useState('');
  const [allBusinesses, setAllBusinesses] = useState<Business[]>([]);
  const [filteredBusinesses, setFilteredBusinesses] = useState<Business[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nextPageToken, setNextPageToken] = useState<string | undefined>();
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); } catch { return []; }
  });
  const [filters, setFilters] = useState<SearchFilters>({});
  const [selectedBusiness, setSelectedBusiness] = useState<Business | null>(null);
  const [stats, setStats] = useState<DashboardStats>({
    totalBusinesses: 0, withWebsite: 0, withoutWebsite: 0,
    avgRating: 0, topCities: [], exportCount: 0,
    withPhone: 0, withEmail: 0, highLeadScore: 0,
  });
  const [exportCount, setExportCount] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Apply filters whenever businesses or filters change
  useEffect(() => {
    const filtered = applyFilters(allBusinesses, filters);
    setFilteredBusinesses(filtered);
    setStats({ ...getDashboardStats(allBusinesses), exportCount });
  }, [allBusinesses, filters, exportCount]);

  // Scroll top button
  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 400);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const saveApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem(LOCAL_KEY, key);
    setShowApiModal(false);
  };

  const addToHistory = useCallback((q: string) => {
    setSearchHistory(prev => {
      const next = [q, ...prev.filter(x => x !== q)].slice(0, 10);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const handleSearch = useCallback(async (searchQuery: string) => {
    if (!apiKey) { setShowApiModal(true); return; }
    setQuery(searchQuery);
    setIsLoading(true);
    setError(null);
    setAllBusinesses([]);
    setNextPageToken(undefined);
    setHasMore(false);
    addToHistory(searchQuery);
    setFilters({});
    setActiveTab('search');

    const result = await searchBusinesses(searchQuery, apiKey, undefined, 20);
    setIsLoading(false);

    if (result.error) {
      setError(result.error);
    } else {
      setAllBusinesses(result.businesses);
      setNextPageToken(result.nextPageToken);
      setHasMore(!!result.nextPageToken);
    }
  }, [apiKey, addToHistory]);

  const loadMore = useCallback(async () => {
    if (!nextPageToken || isLoadingMore || !query) return;
    setIsLoadingMore(true);
    const result = await searchBusinesses(query, apiKey, nextPageToken, 20);
    setIsLoadingMore(false);

    if (!result.error) {
      setAllBusinesses(prev => {
        const existingIds = new Set(prev.map(b => b.id));
        const newBiz = result.businesses.filter(b => !existingIds.has(b.id));
        return [...prev, ...newBiz];
      });
      setNextPageToken(result.nextPageToken);
      setHasMore(!!result.nextPageToken);
    }
  }, [nextPageToken, isLoadingMore, query, apiKey]);

  const handleFiltersChange = useCallback((newFilters: SearchFilters) => {
    setFilters(newFilters);
  }, []);

  const handleExport = (_format: string) => {
    setExportCount(prev => prev + 1);
  };

  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem(HISTORY_KEY);
  };

  const tabs = [
    { id: 'search' as Tab, label: 'Results', icon: <List className="w-4 h-4" /> },
    { id: 'dashboard' as Tab, label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'export' as Tab, label: 'Export', icon: <Download className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-gray-950 text-white" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/8 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-600/8 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-0 w-64 h-64 bg-cyan-600/5 rounded-full blur-3xl" />
      </div>

      {/* API Key Modal */}
      {showApiModal && (
        <ApiKeyModal
          onSave={saveApiKey}
          onClose={apiKey ? () => setShowApiModal(false) : undefined}
          existingKey={apiKey}
        />
      )}

      {/* Business Detail Panel */}
      {selectedBusiness && (
        <BusinessDetailPanel
          business={selectedBusiness}
          onClose={() => setSelectedBusiness(null)}
        />
      )}

      {/* Header */}
      <header className="sticky top-0 z-40 bg-gray-950/90 backdrop-blur border-b border-gray-800/60">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            {/* Logo */}
            <div className="flex items-center gap-2.5 flex-shrink-0">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                <MapPin className="w-4 h-4 text-white" />
              </div>
              <div className="hidden sm:block">
                <div className="text-white font-black text-base leading-none">LeadFinder</div>
                <div className="text-gray-500 text-[10px] font-medium">PRO</div>
              </div>
            </div>

            {/* Search Bar */}
            <div className="flex-1 max-w-2xl">
              <SearchBar
                onSearch={handleSearch}
                isLoading={isLoading}
                searchHistory={searchHistory}
                onClearHistory={clearHistory}
              />
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => setShowApiModal(true)}
                className={`p-2 rounded-xl transition-colors hidden sm:flex items-center gap-1.5 text-xs font-medium ${
                  apiKey ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                }`}
                title="API Key Settings"
              >
                <Key className="w-4 h-4" />
                <span>{apiKey ? 'API ✓' : 'Set Key'}</span>
              </button>
              <button
                className="sm:hidden p-2 rounded-xl hover:bg-gray-800 transition-colors"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <XIcon className="w-5 h-5 text-gray-400" /> : <Menu className="w-5 h-5 text-gray-400" />}
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="sm:hidden mt-3 pt-3 border-t border-gray-800 flex gap-2">
              <button
                onClick={() => { setShowApiModal(true); setMobileMenuOpen(false); }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium ${
                  apiKey ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                }`}
              >
                <Key className="w-3.5 h-3.5" />
                {apiKey ? 'API Key ✓' : 'Set API Key'}
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Layout */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Left Sidebar — Filters (Desktop) */}
          <aside className="hidden lg:block w-72 flex-shrink-0">
            <div className="sticky top-24 space-y-4">
              <FilterPanel
                filters={filters}
                onChange={handleFiltersChange}
                resultCount={filteredBusinesses.length}
                totalCount={allBusinesses.length}
              />
              <ExportPanel
                businesses={filteredBusinesses}
                filteredCount={filteredBusinesses.length}
                onExport={handleExport}
              />
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            {/* Tab Navigation */}
            <div className="flex items-center gap-1 mb-5 bg-gray-900/60 border border-gray-700/60 rounded-2xl p-1">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-blue-600 text-white shadow'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {tab.id === 'search' && allBusinesses.length > 0 && (
                    <span className="bg-white/20 text-white text-xs px-1.5 py-0.5 rounded-full font-bold">
                      {filteredBusinesses.length}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Mobile Filters (shown above results on mobile) */}
            <div className="lg:hidden mb-4 space-y-3">
              {allBusinesses.length > 0 && (
                <>
                  <FilterPanel
                    filters={filters}
                    onChange={handleFiltersChange}
                    resultCount={filteredBusinesses.length}
                    totalCount={allBusinesses.length}
                  />
                  <ExportPanel
                    businesses={filteredBusinesses}
                    filteredCount={filteredBusinesses.length}
                    onExport={handleExport}
                  />
                </>
              )}
            </div>

            {/* Search Tab */}
            {activeTab === 'search' && (
              <div ref={resultsRef}>
                {/* Search State */}
                {!isLoading && allBusinesses.length === 0 && !error && !query && (
                  <WelcomeState onSearch={handleSearch} />
                )}

                {/* Error */}
                {error && (
                  <div className="bg-red-900/30 border border-red-500/40 rounded-2xl p-6 mb-4">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="text-red-300 font-semibold mb-1">Error Fetching Data</div>
                        <div className="text-red-400/80 text-sm">{error}</div>
                        {error.includes('API key') && (
                          <button
                            onClick={() => setShowApiModal(true)}
                            className="mt-3 flex items-center gap-1.5 text-sm text-blue-400 hover:text-blue-300 transition-colors"
                          >
                            <Key className="w-4 h-4" />
                            Configure API Key
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Loading */}
                {isLoading && (
                  <div className="flex flex-col items-center justify-center py-20">
                    <div className="relative w-16 h-16 mb-5">
                      <div className="absolute inset-0 rounded-full border-4 border-blue-500/20" />
                      <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-500 animate-spin" />
                      <MapPin className="absolute inset-0 m-auto w-6 h-6 text-blue-400" />
                    </div>
                    <p className="text-gray-300 font-medium">Searching for businesses...</p>
                    <p className="text-gray-500 text-sm mt-1">Fetching real data from Google Places</p>
                  </div>
                )}

                {/* Results Header */}
                {!isLoading && allBusinesses.length > 0 && (
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h2 className="text-white font-bold text-lg">
                          {filteredBusinesses.length} {filteredBusinesses.length !== allBusinesses.length ? `of ${allBusinesses.length} ` : ''}
                          Lead{filteredBusinesses.length !== 1 ? 's' : ''} Found
                        </h2>
                        <p className="text-gray-500 text-sm mt-0.5">
                          Results for: <span className="text-gray-300 font-medium">"{query}"</span>
                        </p>
                      </div>
                      {hasMore && (
                        <button
                          onClick={loadMore}
                          disabled={isLoadingMore}
                          className="flex items-center gap-2 px-4 py-2 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-400 rounded-xl text-sm font-medium transition-all"
                        >
                          {isLoadingMore ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                          Load More
                        </button>
                      )}
                    </div>
                    <StatsStrip businesses={allBusinesses} />
                  </>
                )}

                {/* Lead Opportunity Banner */}
                {!isLoading && allBusinesses.length > 0 && (() => {
                  const noWebsite = allBusinesses.filter(b => !b.website).length;
                  const hotLeads = allBusinesses.filter(b => (b.leadScore || 0) >= 70).length;
                  return noWebsite > 0 ? (
                    <div className="mb-4 bg-gradient-to-r from-orange-900/30 to-red-900/30 border border-orange-500/30 rounded-2xl p-4 flex items-center gap-3">
                      <Zap className="w-5 h-5 text-orange-400 flex-shrink-0" />
                      <div className="flex-1">
                        <span className="text-orange-300 font-semibold text-sm">
                          {noWebsite} businesses have no website
                        </span>
                        {hotLeads > 0 && (
                          <span className="text-orange-400/80 text-sm"> · {hotLeads} hot leads (70+ score)</span>
                        )}
                      </div>
                      <button
                        onClick={() => handleFiltersChange({ ...filters, noWebsite: true, sortBy: 'lead_score_desc' })}
                        className="flex items-center gap-1 text-orange-400 hover:text-orange-300 text-xs font-medium"
                      >
                        Show Only <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : null;
                })()}

                {/* Results Grid */}
                {!isLoading && allBusinesses.length > 0 && filteredBusinesses.length === 0 && (
                  <EmptyState query={query} />
                )}

                {!isLoading && filteredBusinesses.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-2 gap-3">
                    {filteredBusinesses.map((business, i) => (
                      <BusinessCard
                        key={business.id}
                        business={business}
                        onClick={() => setSelectedBusiness(business)}
                        index={i}
                      />
                    ))}
                  </div>
                )}

                {/* Load More */}
                {!isLoading && allBusinesses.length > 0 && hasMore && (
                  <div className="mt-6 text-center">
                    <button
                      onClick={loadMore}
                      disabled={isLoadingMore}
                      className="px-8 py-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-blue-500/40 text-gray-300 hover:text-white rounded-2xl font-medium transition-all flex items-center gap-2 mx-auto"
                    >
                      {isLoadingMore ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Loading more results...
                        </>
                      ) : (
                        <>
                          <RefreshCw className="w-4 h-4" />
                          Load More Results
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* No more results */}
                {!isLoading && allBusinesses.length > 0 && !hasMore && filteredBusinesses.length > 0 && (
                  <div className="mt-6 text-center text-gray-600 text-sm">
                    All {allBusinesses.length} results loaded
                  </div>
                )}
              </div>
            )}

            {/* Dashboard Tab */}
            {activeTab === 'dashboard' && (
              <Dashboard stats={stats} searchHistory={searchHistory} />
            )}

            {/* Export Tab */}
            {activeTab === 'export' && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-white font-bold text-xl mb-1">Export Leads</h2>
                  <p className="text-gray-400 text-sm">
                    {filteredBusinesses.length} leads ready to export from current search
                  </p>
                </div>
                <ExportPanel
                  businesses={filteredBusinesses}
                  filteredCount={filteredBusinesses.length}
                  onExport={handleExport}
                />
                {filteredBusinesses.length === 0 && (
                  <div className="text-center py-12">
                    <Download className="w-12 h-12 text-gray-700 mx-auto mb-3" />
                    <p className="text-gray-500">Search for businesses first to export leads</p>
                  </div>
                )}
              </div>
            )}
          </main>

          {/* Right Sidebar — Dashboard (Desktop) */}
          <aside className="hidden xl:block w-72 flex-shrink-0">
            <div className="sticky top-24">
              <Dashboard stats={stats} searchHistory={searchHistory} />
            </div>
          </aside>
        </div>
      </div>

      {/* Scroll to top button */}
      {showScrollTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 right-6 w-10 h-10 bg-blue-600 hover:bg-blue-500 text-white rounded-full shadow-lg flex items-center justify-center transition-all z-50"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

      {/* Footer */}
      <footer className="border-t border-gray-800/60 mt-12 py-6 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-5 h-5 bg-gradient-to-br from-blue-500 to-purple-600 rounded-md flex items-center justify-center">
            <MapPin className="w-3 h-3 text-white" />
          </div>
          <span className="text-gray-400 text-sm font-semibold">LeadFinder Pro</span>
        </div>
        <p className="text-gray-600 text-xs">
          Real business data via Google Places API · For legitimate lead generation use only
        </p>
        <p className="text-gray-700 text-xs mt-1">
          Compliant with Google Maps Platform Terms of Service
        </p>
      </footer>
    </div>
  );
}
