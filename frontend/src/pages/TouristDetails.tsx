import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, MapPin, Navigation, ExternalLink, Heart, Star } from 'lucide-react';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import { useAuthStore } from '@/store/useAuthStore';
import api from '@/services/api';

const TouristDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [place, setPlace] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [nearbyFood, setNearbyFood] = useState<any[]>([]);

  useEffect(() => {
    api.get(`/attractions/${id}`)
      .then(async (r) => {
        setPlace(r.data);
        // Fetch nearby food places
        try {
          const foodRes = await api.get('/places/nearby', { params: { lat: r.data.lat, lng: r.data.lng } });
          setNearbyFood(foodRes.data);
        } catch {}
      })
      .catch(() => navigate('/home'))
      .finally(() => setLoading(false));
  }, [id]);

  const toggleSave = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    try {
      await api.post('/saved', { place_id: Number(id), place_type: 'tourist' });
      setSaved(!saved);
    } catch {}
  };

  if (loading) return <div className="pt-20 px-4"><LoadingSkeleton variant="detail" /></div>;
  if (!place) return null;

  return (
    <div className="min-h-screen pb-24 md:pb-8">
      <div className="relative h-72 md:h-96">
        <img src={place.images?.[0] || 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800&fit=crop'} alt={place.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-primary)] via-transparent to-black/30" />
        <button onClick={() => navigate(-1)} className="absolute top-4 left-4 w-10 h-10 rounded-full glass-panel flex items-center justify-center z-10"><ArrowLeft className="w-5 h-5" /></button>
        <div className="absolute top-4 right-4 flex gap-2 z-10">
          <button onClick={toggleSave} className={`w-10 h-10 rounded-full glass-panel flex items-center justify-center ${saved ? 'text-red-500' : ''}`}>
            <Heart className={`w-5 h-5 ${saved ? 'fill-current' : ''}`} />
          </button>
          <div className="px-3 py-1.5 rounded-full bg-brand-cyan/80 text-white text-xs font-bold uppercase backdrop-blur-md capitalize">{place.category}</div>
        </div>
      </div>

      <div className="px-4 -mt-12 relative z-10 max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold mb-2">{place.name}</h1>
          {(place.address || place.city) && <p className="text-sm mb-4 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}><MapPin className="w-3.5 h-3.5" /> {place.address || place.city}</p>}

          {place.rating > 0 && (
            <div className="flex items-center gap-1 mb-4">
              <Star className="w-4 h-4 text-brand-yellow fill-brand-yellow" />
              <span className="font-semibold">{place.rating}</span>
            </div>
          )}

          <div className="flex flex-wrap gap-2 mb-6">
            {place.tags?.map((t: string) => (
              <span key={t} className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-brand-cyan/10 text-brand-cyan">{t}</span>
            ))}
          </div>

          <div className="flex gap-3 mb-8">
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`} target="_blank" rel="noopener noreferrer" className="btn-primary flex items-center gap-2 !text-sm">
              <Navigation className="w-4 h-4" /> Get Directions
            </a>
            {place.wikipedia_url && (
              <a href={place.wikipedia_url} target="_blank" rel="noopener noreferrer" className="btn-secondary flex items-center gap-2 !text-sm">
                <ExternalLink className="w-4 h-4" /> Wikipedia
              </a>
            )}
            <button onClick={() => navigate(`/chat?prompt=What food spots are near ${place.name}?`)} className="btn-secondary flex items-center gap-2 !text-sm">
              Ask AI
            </button>
          </div>

          <p className="leading-relaxed mb-8" style={{ color: 'var(--text-secondary)' }}>{place.description || 'A beautiful tourist destination worth visiting.'}</p>

          {/* Nearby Food Places */}
          {nearbyFood.length > 0 && (
            <div>
              <h3 className="font-bold mb-3">🍽️ Food Spots Nearby</h3>
              <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
                {nearbyFood.slice(0, 5).map((f: any) => (
                  <div key={f.id} onClick={() => navigate(`/food/${f.id}`)} className="min-w-[200px] glass-card overflow-hidden cursor-pointer">
                    <img src={f.images?.[0] || 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=300&fit=crop'} alt={f.name} className="w-full h-24 object-cover" />
                    <div className="p-2">
                      <h4 className="font-semibold text-xs">{f.name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <Star className="w-3 h-3 text-brand-yellow fill-brand-yellow" />
                        <span className="text-[10px]">{f.rating}</span>
                        <span className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>{f.cuisine_type}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default TouristDetails;
