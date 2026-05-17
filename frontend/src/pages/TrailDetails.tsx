import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Heart, MapPin, Clock, Share2 } from 'lucide-react';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import api from '@/services/api';

const TrailDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [trail, setTrail] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/trails/${id}`).then(r => setTrail(r.data)).catch(() => navigate('/trails')).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="pt-20 px-4"><LoadingSkeleton variant="detail" /></div>;
  if (!trail) return null;

  return (
    <div className="min-h-screen pb-24 md:pb-8">
      <div className="relative h-64 md:h-80">
        <img src={trail.cover_image || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&fit=crop'} alt={trail.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-primary)] via-transparent to-black/30" />
        <button onClick={() => navigate(-1)} className="absolute top-4 left-4 w-10 h-10 rounded-full glass-panel flex items-center justify-center z-10">
          <ArrowLeft className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 -mt-16 relative z-10 max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold mb-2">{trail.title}</h1>
          <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>{trail.description}</p>

          <div className="flex items-center gap-4 mb-6 text-sm" style={{ color: 'var(--text-secondary)' }}>
            <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {trail.stops?.length || 0} stops</span>
            <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {trail.estimated_time}</span>
            <span className="flex items-center gap-1"><Heart className="w-4 h-4" /> {trail.likes_count} likes</span>
          </div>

          {trail.creator_username && (
            <div className="flex items-center gap-3 mb-8 glass-panel p-3 !rounded-xl">
              <div className="w-10 h-10 rounded-full gradient-bg-accent flex items-center justify-center text-white font-bold">
                {trail.creator_username[0].toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-sm">@{trail.creator_username}</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Trail Creator</p>
              </div>
            </div>
          )}

          {/* Trail Stops Timeline */}
          <h2 className="font-bold text-lg mb-4">Trail Stops</h2>
          <div className="space-y-0">
            {trail.stops?.map((stop: any, i: number) => (
              <div key={i} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full gradient-bg-primary flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                    {stop.order || i + 1}
                  </div>
                  {i < trail.stops.length - 1 && <div className="w-0.5 flex-1 my-1" style={{ background: 'var(--border-color)' }} />}
                </div>
                <div className="pb-6 flex-1">
                  <div className="glass-card p-4 cursor-pointer" onClick={() => navigate(`/food/${stop.place_id}`)}>
                    <p className="font-semibold text-sm mb-1">Stop {stop.order || i + 1}</p>
                    {stop.note && <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{stop.note}</p>}
                    <span className="text-xs text-brand-orange mt-2 inline-block">View Place →</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default TrailDetails;
