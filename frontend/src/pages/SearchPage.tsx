import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, ArrowLeft, TrendingUp, Utensils, Building, Landmark } from 'lucide-react';
import { useLocationStore } from '@/store/useLocationStore';
import PlaceCard from '@/components/ui/PlaceCard';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import api from '@/services/api';

type SearchTab = 'food' | 'hotels' | 'attractions';

const tabs: { key: SearchTab; label: string; icon: any }[] = [
  { key: 'food', label: 'Food', icon: Utensils },
  { key: 'hotels', label: 'Hotels', icon: Building },
  { key: 'attractions', label: 'Attractions', icon: Landmark },
];

const SearchPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [activeTab, setActiveTab] = useState<SearchTab>('food');
  const [results, setResults] = useState<Record<SearchTab, any[]>>({ food: [], hotels: [], attractions: [] });
  const [loading, setLoading] = useState(false);
  const { lat, lng } = useLocationStore();

  const trendingSearches = ['Biryani', 'Bengali Sweets', 'Street Food', 'Dada Boudi', 'Park Street', 'Hidden Gems', 'Mughlai', 'Budget Hotels', 'Victoria Memorial'];

  useEffect(() => {
    if (query) performSearch(query);
  }, []);

  const performSearch = async (q: string) => {
    if (!q.trim()) return;
    setLoading(true);
    const searchLat = lat || 22.5726;
    const searchLng = lng || 88.3639;
    try {
      const [foodRes, hotelRes, attractionRes] = await Promise.all([
        api.get('/places/search', { params: { q, lat: searchLat, lng: searchLng } }).catch(() => ({ data: [] })),
        api.get('/hotels/nearby', { params: { lat: searchLat, lng: searchLng } }).catch(() => ({ data: [] })),
        api.get('/attractions/nearby', { params: { lat: searchLat, lng: searchLng } }).catch(() => ({ data: [] })),
      ]);

      // Filter hotels/attractions by query match
      const filterByName = (items: any[], term: string) =>
        term ? items.filter(i =>
          (i.name || '').toLowerCase().includes(term.toLowerCase()) ||
          (i.hotel_type || i.category || i.cuisine_type || '').toLowerCase().includes(term.toLowerCase()) ||
          (i.city || '').toLowerCase().includes(term.toLowerCase())
        ) : items;

      setResults({
        food: foodRes.data,
        hotels: filterByName(hotelRes.data, q),
        attractions: filterByName(attractionRes.data, q),
      });
    } catch {
      setResults({ food: [], hotels: [], attractions: [] });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(query);
  };

  const currentResults = results[activeTab];
  const totalResults = results.food.length + results.hotels.length + results.attractions.length;

  const getDetailRoute = (item: any) => {
    if (activeTab === 'hotels') return `/hotel/${item.id}`;
    if (activeTab === 'attractions') return `/tourist/${item.id}`;
    return `/food/${item.id}`;
  };

  const getPlaceType = (): 'food' | 'hotel' | 'tourist' => {
    if (activeTab === 'hotels') return 'hotel';
    if (activeTab === 'attractions') return 'tourist';
    return 'food';
  };

  return (
    <div className="min-h-screen pb-24 md:pb-8">
      <div className="max-w-6xl mx-auto px-4 pt-4 md:pt-8">
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex items-center gap-3 mb-4">
          <button type="button" onClick={() => navigate(-1)} className="p-2"><ArrowLeft className="w-5 h-5" /></button>
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search foods, hotels, attractions..."
              className="glass-input !rounded-2xl !pl-11"
              autoFocus
            />
          </div>
        </form>

        {/* Category Tabs */}
        {query && (
          <div className="flex gap-2 mb-6">
            {tabs.map(tab => {
              const count = results[tab.key].length;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                    activeTab === tab.key ? 'gradient-bg-primary text-white shadow-lg' : 'glass-panel'
                  }`}
                >
                  <tab.icon className="w-3.5 h-3.5" />
                  {tab.label}
                  {count > 0 && <span className={`text-[10px] ${activeTab === tab.key ? 'text-white/80' : ''}`}>({count})</span>}
                </button>
              );
            })}
          </div>
        )}

        {/* Trending Searches (when no query) */}
        {!query && !totalResults && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-4 h-4 text-brand-orange" />
              <h3 className="font-semibold text-sm">Trending Searches</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {trendingSearches.map(t => (
                <button key={t} onClick={() => { setQuery(t); performSearch(t); }} className="px-4 py-2 rounded-full text-sm transition-all hover:scale-105" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {loading ? <LoadingSkeleton count={6} /> : (
          currentResults.length > 0 ? (
            <div>
              <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
                {totalResults} total results for "{query}" · Showing {currentResults.length} {activeTab}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {currentResults.map((item: any) => (
                  <PlaceCard
                    key={item.id}
                    id={item.id}
                    name={item.name}
                    image={item.images?.[0]}
                    rating={item.rating}
                    cuisine={item.cuisine_type || item.hotel_type || item.category}
                    priceRange={item.price_range}
                    type={getPlaceType()}
                    tags={item.tags}
                    onClick={() => navigate(getDetailRoute(item))}
                  />
                ))}
              </div>
            </div>
          ) : query && !loading ? (
            <div className="text-center py-16">
              <p className="text-lg font-semibold mb-2">No {activeTab} found</p>
              <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>Try a different search term or category</p>
              <div className="flex justify-center gap-2">
                {tabs.filter(t => t.key !== activeTab && results[t.key].length > 0).map(t => (
                  <button key={t.key} onClick={() => setActiveTab(t.key)} className="btn-secondary !text-sm flex items-center gap-1">
                    <t.icon className="w-3.5 h-3.5" />
                    {results[t.key].length} {t.label}
                  </button>
                ))}
              </div>
            </div>
          ) : null
        )}
      </div>
    </div>
  );
};

export default SearchPage;
