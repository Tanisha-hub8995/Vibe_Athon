import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/store/useAuthStore';
import { useNavigate } from 'react-router-dom';
import { MapPin, Heart, Star, Settings, Route, MessageSquare, LogOut, Utensils, Building, Landmark, ChevronRight } from 'lucide-react';
import api from '@/services/api';

const Profile = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const [savedPlaces, setSavedPlaces] = useState<any[]>([]);
  const [stats, setStats] = useState({ trails: 0, saved: 0, reviews: 0, chats: 0 });
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchProfileData();
  }, [isAuthenticated]);

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      const [savedRes, historyRes] = await Promise.all([
        api.get('/saved').catch(() => ({ data: [] })),
        api.get('/chat/history').catch(() => ({ data: [] })),
      ]);
      setSavedPlaces(savedRes.data);
      setStats({
        trails: 0,
        saved: savedRes.data.length,
        reviews: 0,
        chats: historyRes.data.length,
      });
    } catch {} finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated || !user) return null;

  const statItems = [
    { icon: <Route className="w-5 h-5 text-brand-orange" />, label: 'Trails', count: stats.trails },
    { icon: <Heart className="w-5 h-5 text-brand-red" />, label: 'Saved', count: stats.saved },
    { icon: <Star className="w-5 h-5 text-brand-yellow" />, label: 'Reviews', count: stats.reviews },
    { icon: <MessageSquare className="w-5 h-5 text-brand-purple" />, label: 'Chats', count: stats.chats },
  ];

  const placeTypeIcons: Record<string, any> = {
    food: <Utensils className="w-4 h-4 text-brand-orange" />,
    hotel: <Building className="w-4 h-4 text-brand-purple" />,
    tourist: <Landmark className="w-4 h-4 text-brand-cyan" />,
  };

  const navigateToPlace = (place: any) => {
    const routes: Record<string, string> = { food: '/food/', hotel: '/hotel/', tourist: '/tourist/' };
    navigate((routes[place.place_type] || '/food/') + place.place_id);
  };

  return (
    <div className="min-h-screen pb-24 md:pb-8">
      <div className="max-w-2xl mx-auto px-4 pt-4 md:pt-8">
        {/* Profile Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <div className="w-24 h-24 rounded-full gradient-bg-primary mx-auto flex items-center justify-center text-3xl font-bold text-white mb-4 ring-4 ring-brand-orange/20">
            {user.avatar_url ? (
              <img src={user.avatar_url} alt={user.username} className="w-full h-full rounded-full object-cover" />
            ) : (
              user.username?.[0]?.toUpperCase() || 'U'
            )}
          </div>
          <h1 className="text-2xl font-bold mb-1">{user.full_name || user.username}</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>@{user.username}</p>
          {user.bio && <p className="text-sm mt-2" style={{ color: 'var(--text-secondary)' }}>{user.bio}</p>}
          {user.preferences?.cuisines && (
            <div className="flex justify-center gap-2 mt-3 flex-wrap">
              {user.preferences.cuisines.map((c: string) => (
                <span key={c} className="px-2.5 py-1 rounded-full text-[10px] font-medium bg-brand-orange/10 text-brand-orange">{c}</span>
              ))}
            </div>
          )}
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3 mb-8">
          {statItems.map((stat, i) => (
            <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }} className="glass-card p-4 text-center">
              <div className="flex justify-center mb-2">{stat.icon}</div>
              <p className="text-lg font-bold">{loading ? '—' : stat.count}</p>
              <p className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Menu Items */}
        <div className="space-y-2">
          <button onClick={() => setActiveSection(activeSection === 'saved' ? null : 'saved')} className="w-full flex items-center gap-4 p-4 rounded-xl text-left transition-colors hover:bg-[var(--glass-hover)]" style={{ border: '1px solid var(--glass-border)' }}>
            <Heart className="w-5 h-5" style={{ color: 'var(--text-secondary)' }} />
            <span className="font-medium text-sm flex-1">Saved Places</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-brand-orange/10 text-brand-orange">{stats.saved}</span>
            <ChevronRight className={`w-4 h-4 transition-transform ${activeSection === 'saved' ? 'rotate-90' : ''}`} style={{ color: 'var(--text-secondary)' }} />
          </button>

          {/* Saved Places Expandable */}
          {activeSection === 'saved' && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="overflow-hidden pl-4">
              {savedPlaces.length === 0 ? (
                <p className="text-sm py-4 text-center" style={{ color: 'var(--text-secondary)' }}>No saved places yet. Explore and save your favorites!</p>
              ) : (
                <div className="space-y-2 py-2">
                  {savedPlaces.map((sp: any) => (
                    <div key={sp.id} onClick={() => navigateToPlace(sp)} className="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors hover:bg-[var(--glass-hover)]" style={{ border: '1px solid var(--glass-border)' }}>
                      {placeTypeIcons[sp.place_type] || placeTypeIcons.food}
                      <div className="flex-1">
                        <p className="text-sm font-medium capitalize">{sp.place_type} #{sp.place_id}</p>
                        <p className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>Saved {new Date(sp.created_at).toLocaleDateString()}</p>
                      </div>
                      <ChevronRight className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {[
            { icon: <Route className="w-5 h-5" />, label: 'My Trails', onClick: () => navigate('/trails') },
            { icon: <MessageSquare className="w-5 h-5" />, label: 'Chat History', onClick: () => navigate('/chat') },
            { icon: <Settings className="w-5 h-5" />, label: 'Settings', onClick: () => navigate('/settings') },
          ].map((item, i) => (
            <button key={i} onClick={item.onClick} className="w-full flex items-center gap-4 p-4 rounded-xl text-left transition-colors hover:bg-[var(--glass-hover)]" style={{ border: '1px solid var(--glass-border)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>{item.icon}</span>
              <span className="font-medium text-sm">{item.label}</span>
            </button>
          ))}

          <button onClick={() => { logout(); navigate('/'); }} className="w-full flex items-center gap-4 p-4 rounded-xl text-left text-red-400 transition-colors hover:bg-red-500/10" style={{ border: '1px solid var(--glass-border)' }}>
            <LogOut className="w-5 h-5" />
            <span className="font-medium text-sm">Log Out</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
