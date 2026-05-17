import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Route, Heart, Clock, MapPin, Plus } from 'lucide-react';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import api from '@/services/api';

const FoodTrails = () => {
  const navigate = useNavigate();
  const [trails, setTrails] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/trails/').then(r => setTrails(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen pb-24 md:pb-8">
      <div className="max-w-6xl mx-auto px-4 pt-4 md:pt-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-1" style={{ fontFamily: 'var(--font-display)' }}>Food Trails</h1>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Curated culinary journeys to explore</p>
            </div>
            <button onClick={() => navigate('/chat?prompt=Help me create a food trail')} className="btn-primary flex items-center gap-2 !text-sm">
              <Plus className="w-4 h-4" /> Create Trail
            </button>
          </div>
        </motion.div>

        {loading ? <LoadingSkeleton count={4} /> : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {trails.map((trail, i) => (
              <motion.div
                key={trail.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                onClick={() => navigate(`/trails/${trail.id}`)}
                className="glass-card overflow-hidden cursor-pointer group"
              >
                <div className="relative h-48">
                  <img src={trail.cover_image || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&fit=crop'} alt={trail.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="text-xl font-bold text-white mb-1">{trail.title}</h3>
                    <p className="text-xs text-white/70 line-clamp-2">{trail.description}</p>
                  </div>
                </div>
                <div className="p-4 flex items-center justify-between text-xs" style={{ color: 'var(--text-secondary)' }}>
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {trail.stops?.length || 0} stops</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {trail.estimated_time || 'Half day'}</span>
                    <span className="flex items-center gap-1"><Heart className="w-3 h-3" /> {trail.likes_count}</span>
                  </div>
                  {trail.cuisine_focus && <span className="px-2 py-0.5 rounded-full bg-brand-orange/10 text-brand-orange text-[10px] font-medium">{trail.cuisine_focus}</span>}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FoodTrails;
