import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, MapPin, Utensils, Building, Landmark, Star, TrendingUp, Sparkles, Mic, Gem, ChefHat } from 'lucide-react';
import { useLocationStore } from '@/store/useLocationStore';
import PlaceCard from '@/components/ui/PlaceCard';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import FloatingAIButton from '@/components/ui/FloatingAIButton';
import { HeroSection } from '@/components/ui/HeroSection';
import api from '@/services/api';

const categories = [
  { label: 'Street Food', icon: '🥘', cuisine: 'Street Food' },
  { label: 'Bengali', icon: '🐟', cuisine: 'Bengali' },
  { label: 'Mughlai', icon: '🍗', cuisine: 'Mughlai' },
  { label: 'Sweets', icon: '🍬', cuisine: 'Sweets' },
  { label: 'Cafe', icon: '☕', cuisine: 'Cafe' },
  { label: 'Fine Dining', icon: '🍽️', cuisine: 'Continental' },
];

const Home = () => {
  const navigate = useNavigate();
  const { lat, lng, city, requestLocation } = useLocationStore();
  const [foods, setFoods] = useState<any[]>([]);
  const [hotels, setHotels] = useState<any[]>([]);
  const [attractions, setAttractions] = useState<any[]>([]);
  const [trails, setTrails] = useState<any[]>([]);
  const [hiddenGems, setHiddenGems] = useState<any[]>([]);
  const [famousDishes, setFamousDishes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    requestLocation();
  }, []);

  useEffect(() => {
    fetchData();
  }, [lat, lng]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const coords = { lat: lat || 22.5726, lng: lng || 88.3639 };
      const [foodRes, hotelRes, attractionRes, trailRes, gemsRes, dishesRes] = await Promise.all([
        api.get('/places/nearby', { params: coords }).catch(() => ({ data: [] })),
        api.get('/hotels/nearby', { params: coords }).catch(() => ({ data: [] })),
        api.get('/attractions/nearby', { params: coords }).catch(() => ({ data: [] })),
        api.get('/trails/').catch(() => ({ data: [] })),
        api.get('/places/hidden-gems/discover').catch(() => ({ data: [] })),
        api.get('/places/famous-dishes/all').catch(() => ({ data: [] })),
      ]);
      setFoods(foodRes.data);
      setHotels(hotelRes.data);
      setAttractions(attractionRes.data);
      setTrails(trailRes.data);
      setHiddenGems(gemsRes.data);
      setFamousDishes(dishesRes.data);
    } catch (e) {
      console.error('Failed to fetch data:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <div className="min-h-screen pb-24 md:pb-8">
      {/* Show Hero on first visit or if not authenticated */}
      <HeroSection />

      <div className="max-w-6xl mx-auto px-4">
        {/* Hero Section Alternative - Compact Header */}
        <div className="relative px-0 pt-6 pb-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-4 h-4 text-brand-orange" />
              <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{city || 'Detecting location...'}</span>
            </div>

            <h1 className="text-3xl md:text-4xl font-bold mb-6" style={{ fontFamily: 'var(--font-display)' }}>
              What are you <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-orange via-brand-yellow to-brand-cyan">craving</span>?
            </h1>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="relative max-w-2xl">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--text-secondary)' }} />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search foods, hotels, places..."
                className="glass-input !rounded-2xl !py-4 !pl-12 !pr-12 text-base shadow-lg"
              />
              <button type="button" className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-orange hover:scale-110 transition-transform">
                <Mic className="w-5 h-5" />
              </button>
            </form>
          </motion.div>
        </div>

        {/* Category Chips */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
            {categories.map((cat, idx) => (
              <motion.button
                key={cat.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 + idx * 0.05 }}
                whileHover={{ scale: 1.05 }}
                onClick={() => navigate(`/search?q=${cat.cuisine}`)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-full whitespace-nowrap text-sm font-semibold transition-all shadow-md hover:shadow-lg"
                style={{
                  background: 'linear-gradient(135deg, var(--glass-bg), rgba(255,255,255,0.05))',
                  border: '1px solid var(--glass-border)',
                }}
              >
                <span className="text-lg">{cat.icon}</span>
                {cat.label}
              </motion.button>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="max-w-6xl mx-auto px-4 space-y-12">

        {/* ✨ Famous Dishes Showcase */}
        {famousDishes.length > 0 && (
          <Section
            title="Famous Dishes"
            subtitle="Must-try dishes from iconic spots"
            icon={<Sparkles className="w-5 h-5 text-brand-yellow" />}
          >
            <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
              {famousDishes.slice(0, 10).map((d: any, i: number) => (
                <motion.div
                  key={`${d.place_id}-${d.dish}-${i}`}
                  whileHover={{ y: -4, scale: 1.02 }}
                  onClick={() => navigate(`/food/${d.place_id}`)}
                  className="min-w-[180px] glass-card overflow-hidden cursor-pointer group"
                >
                  <div className="relative h-28">
                    <img
                      src={d.image || 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&fit=crop'}
                      alt={d.dish}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <div className="absolute bottom-2 left-2 right-2">
                      <p className="text-white font-bold text-sm leading-tight line-clamp-1">🍽️ {d.dish}</p>
                    </div>
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-medium line-clamp-1">{d.place_name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-brand-orange/10 text-brand-orange">{d.cuisine_type}</span>
                      <div className="flex items-center gap-0.5">
                        <Star className="w-2.5 h-2.5 text-brand-yellow fill-brand-yellow" />
                        <span className="text-[10px] font-semibold">{d.rating}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </Section>
        )}

        {/* 💎 Hidden Gems / Discoveries */}
        {hiddenGems.length > 0 && (
          <Section
            title="Hidden Discoveries"
            subtitle="Secret local gems & undiscovered spots"
            icon={<Gem className="w-5 h-5 text-brand-purple" />}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {hiddenGems.slice(0, 3).map((place: any) => (
                <motion.div
                  key={place.id}
                  whileHover={{ y: -4 }}
                  onClick={() => navigate(`/food/${place.id}`)}
                  className="glass-card overflow-hidden cursor-pointer group relative"
                >
                  {/* Hidden Gem Ribbon */}
                  <div className="absolute top-3 right-3 z-10 flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-500/90 to-orange-500/90 text-white text-[10px] font-bold uppercase backdrop-blur-md shadow-lg">
                    <Gem className="w-3 h-3" /> Hidden Gem
                  </div>
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={place.images?.[0] || 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=600&fit=crop'}
                      alt={place.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <h3 className="text-white font-bold text-lg mb-0.5">{place.name}</h3>
                      <p className="text-white/70 text-xs">{place.cuisine_type} · {place.city}</p>
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="text-xs leading-relaxed mb-3 line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                      {place.story_history || place.description}
                    </p>
                    {/* Famous dishes tags */}
                    {place.famous_dishes?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {place.famous_dishes.slice(0, 3).map((dish: string) => (
                          <span key={dish} className="text-[10px] px-2 py-0.5 rounded-full bg-brand-orange/10 text-brand-orange font-medium">
                            🍽️ {dish}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-brand-yellow fill-brand-yellow" />
                        <span className="text-sm font-semibold">{place.rating}</span>
                        <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>· {'₹'.repeat(place.price_range)}</span>
                      </div>
                      <span className="text-xs font-medium text-brand-orange">Discover →</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </Section>
        )}

        {/* Near You - Foods */}
        <Section
          title="Near You"
          subtitle="Authentic food spots nearby"
          icon={<Utensils className="w-5 h-5 text-brand-orange" />}
          onSeeAll={() => navigate('/explore')}
        >
          {loading ? <LoadingSkeleton count={4} /> : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {foods.slice(0, 4).map((place, idx) => (
                <PlaceCard
                  key={place.id}
                  id={place.id}
                  name={place.name}
                  image={place.images?.[0]}
                  rating={place.rating}
                  cuisine={place.cuisine_type}
                  priceRange={place.price_range}
                  type="food"
                  tags={place.tags}
                  famousDishes={place.famous_dishes}
                  delay={idx * 0.1}
                  onClick={() => navigate(`/food/${place.id}`)}
                />
              ))}
            </div>
          )}
        </Section>

        {/* Trending Food Trails */}
        {trails.length > 0 && (
          <Section
            title="Trending Trails"
            subtitle="Popular food journeys"
            icon={<TrendingUp className="w-5 h-5 text-brand-purple" />}
            onSeeAll={() => navigate('/trails')}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {trails.slice(0, 2).map((trail: any, idx: number) => (
                <motion.div
                  key={trail.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  whileHover={{ y: -3, scale: 1.02 }}
                  onClick={() => navigate(`/trails/${trail.id}`)}
                  className="glass-card overflow-hidden cursor-pointer flex shadow-lg hover:shadow-xl transition-all"
                >
                  <img src={trail.cover_image || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=300&fit=crop'} alt={trail.title} className="w-32 h-full object-cover" />
                  <div className="p-4 flex-1">
                    <h3 className="font-bold mb-1">{trail.title}</h3>
                    <p className="text-xs line-clamp-2 mb-3" style={{ color: 'var(--text-secondary)' }}>{trail.description}</p>
                    <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
                      <span>❤️ {trail.likes_count}</span>
                      <span>📍 {trail.stops?.length || 0} stops</span>
                      <span>⏱️ {trail.estimated_time}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </Section>
        )}

        {/* Nearby Hotels */}
        <Section
          title="Stay Nearby"
          subtitle="Hotels near food spots"
          icon={<Building className="w-5 h-5 text-brand-cyan" />}
          onSeeAll={() => navigate('/explore?tab=hotels')}
        >
          {loading ? <LoadingSkeleton count={3} /> : (
            <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
              {hotels.slice(0, 4).map((hotel: any, idx: number) => (
                <motion.div
                  key={hotel.id}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.08 }}
                  whileHover={{ y: -5, scale: 1.03 }}
                  onClick={() => navigate(`/hotel/${hotel.id}`)}
                  className="min-w-[260px] glass-card overflow-hidden cursor-pointer shadow-lg hover:shadow-xl transition-all"
                >
                  <img src={hotel.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&fit=crop'} alt={hotel.name} className="w-full h-32 object-cover" />
                  <div className="p-3">
                    <h3 className="font-bold text-sm mb-1">{hotel.name}</h3>
                    <div className="flex items-center justify-between">
                      <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>₹{hotel.price_per_night}/night</span>
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-brand-yellow fill-brand-yellow" />
                        <span className="text-xs font-semibold">{hotel.rating}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </Section>

        {/* Tourist Attractions */}
        <Section
          title="Explore Nearby"
          subtitle="Tourist attractions around you"
          icon={<Landmark className="w-5 h-5 text-brand-yellow" />}
          onSeeAll={() => navigate('/explore?tab=attractions')}
        >
          {loading ? <LoadingSkeleton count={3} /> : (
            <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
              {attractions.slice(0, 4).map((a: any, idx: number) => (
                <motion.div
                  key={a.id}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.08 }}
                  whileHover={{ y: -5, scale: 1.03 }}
                  onClick={() => navigate(`/tourist/${a.id}`)}
                  className="min-w-[200px] glass-card overflow-hidden cursor-pointer shadow-lg hover:shadow-xl transition-all"
                >
                  <img src={a.images?.[0] || 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=400&fit=crop'} alt={a.name} className="w-full h-28 object-cover" />
                  <div className="p-3">
                    <h3 className="font-bold text-sm">{a.name}</h3>
                    <span className="text-xs capitalize" style={{ color: 'var(--text-secondary)' }}>{a.category}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </Section>
      </div>

      <FloatingAIButton />
    </div>
  );
};

const Section = ({ title, subtitle, icon, children, onSeeAll }: any) => (
  <motion.section
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-100px' }}
    transition={{ duration: 0.6 }}
  >
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      className="flex items-center justify-between mb-6"
    >
      <div className="flex items-center gap-3">
        <motion.div
          whileHover={{ rotate: 10, scale: 1.1 }}
          className="p-3 rounded-xl shadow-lg"
          style={{ background: 'linear-gradient(135deg, var(--glass-bg), rgba(255,255,255,0.1))' }}
        >
          {icon}
        </motion.div>
        <div>
          <h2 className="text-xl font-bold">{title}</h2>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{subtitle}</p>
        </div>
      </div>
      {onSeeAll && (
        <motion.button
          whileHover={{ scale: 1.05, x: 5 }}
          onClick={onSeeAll}
          className="text-xs font-bold text-brand-orange hover:underline transition-all"
        >
          See All →
        </motion.button>
      )}
    </motion.div>
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ delay: 0.1 }}
    >
      {children}
    </motion.div>
  </motion.section>
);

export default Home;
