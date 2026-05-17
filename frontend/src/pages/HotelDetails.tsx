import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Star, MapPin, Navigation, Heart, Wifi, Coffee, Dumbbell, Car, Bath } from 'lucide-react';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import { useAuthStore } from '@/store/useAuthStore';
import api from '@/services/api';

const amenityIcons: Record<string, any> = {
  WiFi: Wifi, wifi: Wifi, AC: Bath, ac: Bath,
  Gym: Dumbbell, gym: Dumbbell, Restaurant: Coffee,
  Parking: Car, parking: Car,
};

const HotelDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [hotel, setHotel] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get(`/hotels/${id}`).then(r => setHotel(r.data)).catch(() => navigate('/home')).finally(() => setLoading(false));
  }, [id]);

  const toggleSave = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    try {
      await api.post('/saved', { place_id: Number(id), place_type: 'hotel' });
      setSaved(!saved);
    } catch {}
  };

  if (loading) return <div className="pt-20 px-4"><LoadingSkeleton variant="detail" /></div>;
  if (!hotel) return null;

  const typeColorMap: Record<string, string> = {
    luxury: 'bg-brand-yellow/20 text-brand-yellow',
    mid: 'bg-brand-purple/20 text-brand-purple',
    budget: 'bg-brand-cyan/20 text-brand-cyan',
    homestay: 'bg-brand-orange/20 text-brand-orange',
  };

  return (
    <div className="min-h-screen pb-24 md:pb-8">
      <div className="relative h-72 md:h-96">
        <img src={hotel.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&fit=crop'} alt={hotel.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-primary)] via-transparent to-black/30" />
        <button onClick={() => navigate(-1)} className="absolute top-4 left-4 w-10 h-10 rounded-full glass-panel flex items-center justify-center z-10">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="absolute top-4 right-4 flex gap-2 z-10">
          <button onClick={toggleSave} className={`w-10 h-10 rounded-full glass-panel flex items-center justify-center ${saved ? 'text-red-500' : ''}`}>
            <Heart className={`w-5 h-5 ${saved ? 'fill-current' : ''}`} />
          </button>
          <div className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase backdrop-blur-md ${typeColorMap[hotel.hotel_type] || 'bg-brand-purple/20 text-brand-purple'}`}>
            {hotel.hotel_type}
          </div>
        </div>
      </div>

      <div className="px-4 -mt-12 relative z-10 max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold mb-2">{hotel.name}</h1>
          <div className="flex items-center gap-4 mb-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
            <div className="flex items-center gap-1"><Star className="w-4 h-4 text-brand-yellow fill-brand-yellow" /><span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{hotel.rating}</span></div>
            <span className="text-lg font-bold text-brand-orange">₹{hotel.price_per_night}<span className="text-xs font-normal" style={{ color: 'var(--text-secondary)' }}>/night</span></span>
          </div>
          {hotel.address && <p className="text-sm mb-6 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}><MapPin className="w-3.5 h-3.5" /> {hotel.address}</p>}

          <div className="flex gap-3 mb-8">
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${hotel.lat},${hotel.lng}`} target="_blank" rel="noopener noreferrer" className="btn-primary flex items-center gap-2 !text-sm">
              <Navigation className="w-4 h-4" /> Get Directions
            </a>
            <button onClick={() => navigate(`/chat?prompt=Tell me about ${hotel.name} hotel`)} className="btn-secondary flex items-center gap-2 !text-sm">
              Ask AI
            </button>
          </div>

          <p className="mb-6 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{hotel.description}</p>

          {hotel.amenities?.length > 0 && (
            <div className="mb-6">
              <h3 className="font-bold mb-3">Amenities</h3>
              <div className="flex flex-wrap gap-2">
                {hotel.amenities.map((a: string) => {
                  const Icon = amenityIcons[a];
                  return (
                    <span key={a} className="glass-panel !rounded-full px-3 py-1.5 text-xs font-medium flex items-center gap-1.5">
                      {Icon && <Icon className="w-3.5 h-3.5 text-brand-cyan" />}
                      {a}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default HotelDetails;
