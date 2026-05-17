import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Star, Clock, Phone, Globe, MapPin, Heart, Navigation, Send, Gem, Camera } from 'lucide-react';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import ImageUpload from '@/components/ui/ImageUpload';
import { useAuthStore } from '@/store/useAuthStore';
import api from '@/services/api';

const FoodDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [place, setPlace] = useState<any>(null);
  const [hotels, setHotels] = useState<any[]>([]);
  const [attractions, setAttractions] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('about');
  const [saved, setSaved] = useState(false);

  // Review form
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewImages, setReviewImages] = useState<string[]>([]);
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/places/${id}`);
      setPlace(res.data);
      const [hotelRes, attractionRes, reviewRes] = await Promise.all([
        api.get('/hotels/nearby', { params: { lat: res.data.lat, lng: res.data.lng } }).catch(() => ({ data: [] })),
        api.get('/attractions/nearby', { params: { lat: res.data.lat, lng: res.data.lng } }).catch(() => ({ data: [] })),
        api.get(`/reviews/food/${id}`).catch(() => ({ data: [] })),
      ]);
      setHotels(hotelRes.data);
      setAttractions(attractionRes.data);
      setReviews(reviewRes.data);
    } catch {
      navigate('/home');
    } finally {
      setLoading(false);
    }
  };

  const toggleSave = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    try {
      await api.post('/saved', { place_id: Number(id), place_type: 'food' });
      setSaved(!saved);
    } catch {}
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) { navigate('/login'); return; }
    if (!reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      const res = await api.post('/reviews', {
        place_id: Number(id),
        place_type: 'food',
        rating: reviewRating,
        comment: reviewComment,
        images: reviewImages,
      });
      setReviews(prev => [res.data, ...prev]);
      setReviewComment('');
      setReviewRating(5);
      setReviewImages([]);
    } catch {}
    setSubmittingReview(false);
  };

  if (loading) return <div className="pt-20 px-4"><LoadingSkeleton variant="detail" /></div>;
  if (!place) return null;

  const heroImage = place.images?.[0] || 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800&fit=crop';
  const isHiddenGem = place.tags?.includes('hidden-gem') || place.is_hidden_gem;

  return (
    <div className="min-h-screen pb-24 md:pb-8">
      {/* Hero Image */}
      <div className="relative h-72 md:h-96">
        <img src={heroImage} alt={place.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-primary)] via-transparent to-black/30" />
        <button onClick={() => navigate(-1)} className="absolute top-4 left-4 w-10 h-10 rounded-full glass-panel flex items-center justify-center z-10">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="absolute top-4 right-4 flex gap-2 z-10">
          <button onClick={toggleSave} className={`w-10 h-10 rounded-full glass-panel flex items-center justify-center ${saved ? 'text-red-500' : ''}`}>
            <Heart className={`w-5 h-5 ${saved ? 'fill-current' : ''}`} />
          </button>
        </div>
        {/* Hidden Gem Badge */}
        {isHiddenGem && (
          <div className="absolute bottom-16 left-4 z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold uppercase shadow-lg">
            <Gem className="w-3.5 h-3.5" /> Hidden Gem
          </div>
        )}
      </div>

      {/* Content */}
      <div className="px-4 -mt-12 relative z-10 max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            {place.tags?.map((tag: string) => (
              <span key={tag} className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-brand-orange/20 text-brand-orange">{tag}</span>
            ))}
          </div>
          <h1 className="text-3xl font-bold mb-2">{place.name}</h1>
          <div className="flex items-center gap-4 mb-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-brand-yellow fill-brand-yellow" />
              <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{place.rating}</span>
              <span>({place.total_reviews} reviews)</span>
            </div>
            <span>{'₹'.repeat(place.price_range)}</span>
            <span>{place.cuisine_type}</span>
          </div>

          {/* Quick Info */}
          <div className="flex flex-wrap gap-3 mb-6">
            {place.opening_hours && (
              <div className="flex items-center gap-1.5 text-xs glass-panel !rounded-full px-3 py-1.5">
                <Clock className="w-3.5 h-3.5 text-brand-cyan" />
                {place.opening_hours}
              </div>
            )}
            {place.address && (
              <div className="flex items-center gap-1.5 text-xs glass-panel !rounded-full px-3 py-1.5">
                <MapPin className="w-3.5 h-3.5 text-brand-orange" />
                {place.address}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mb-8">
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary flex items-center gap-2 !text-sm"
            >
              <Navigation className="w-4 h-4" /> Get Directions
            </a>
            <button onClick={() => navigate(`/chat?prompt=Tell me about ${place.name}`)} className="btn-secondary flex items-center gap-2 !text-sm">
              Ask AI About This Place
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-6 border-b" style={{ borderColor: 'var(--border-color)' }}>
            {['about', 'dishes', 'reviews', 'nearby'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-3 text-sm font-medium capitalize transition-colors relative ${
                  activeTab === tab ? 'text-brand-orange' : ''
                }`}
                style={{ color: activeTab === tab ? undefined : 'var(--text-secondary)' }}
              >
                {tab}
                {activeTab === tab && <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-orange rounded-full" />}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === 'about' && (
            <div className="space-y-6">
              <p className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{place.description}</p>
              {place.story_history && (
                <div className="glass-panel p-5">
                  <h3 className="font-bold mb-2 flex items-center gap-2">📖 Story & History</h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{place.story_history}</p>
                </div>
              )}
              {place.phone && <InfoRow icon={<Phone className="w-4 h-4" />} label="Phone" value={place.phone} />}
              {place.website && <InfoRow icon={<Globe className="w-4 h-4" />} label="Website" value={place.website} />}
            </div>
          )}

          {activeTab === 'dishes' && (
            <div>
              <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>Must-try dishes at {place.name}</p>
              <div className="grid grid-cols-2 gap-3">
                {place.famous_dishes?.map((dish: string, i: number) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.08 }}
                    className="glass-card p-4 text-center group cursor-pointer hover:border-brand-orange/30 transition-all"
                    onClick={() => navigate(`/chat?prompt=Tell me about the dish "${dish}" from ${place.name}`)}
                  >
                    <span className="text-3xl mb-2 block">🍽️</span>
                    <span className="text-sm font-semibold block mb-1">{dish}</span>
                    <span className="text-[10px] text-brand-orange opacity-0 group-hover:opacity-100 transition-opacity">Ask AI about this →</span>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-4">
              {/* Review Form */}
              <form onSubmit={submitReview} className="glass-panel p-4 space-y-3">
                <h3 className="font-semibold text-sm">Write a Review</h3>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="transition-transform hover:scale-110"
                    >
                      <Star className={`w-6 h-6 ${star <= reviewRating ? 'text-brand-yellow fill-brand-yellow' : 'text-brand-muted'}`} />
                    </button>
                  ))}
                  <span className="text-sm ml-2 font-medium">{reviewRating}.0</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={reviewComment}
                    onChange={e => setReviewComment(e.target.value)}
                    placeholder="Share your experience..."
                    className="glass-input flex-1 !rounded-xl !py-2.5"
                    required
                  />
                  <button
                    type="submit"
                    disabled={submittingReview || !reviewComment.trim()}
                    className="w-10 h-10 rounded-xl gradient-bg-primary flex items-center justify-center text-white disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
                {/* Photo upload for reviews */}
                <ImageUpload
                  images={reviewImages}
                  onChange={setReviewImages}
                  maxImages={3}
                />
              </form>

              {reviews.length === 0 ? (
                <p className="text-center py-8" style={{ color: 'var(--text-secondary)' }}>No reviews yet. Be the first!</p>
              ) : (
                reviews.map((r: any) => (
                  <div key={r.id} className="glass-card p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 rounded-full gradient-bg-accent flex items-center justify-center text-white text-xs font-bold">
                        {r.username?.[0]?.toUpperCase() || 'U'}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{r.username}</p>
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 text-brand-yellow fill-brand-yellow" />
                          <span className="text-xs">{r.rating}</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>{r.comment}</p>
                    {/* Review images */}
                    {r.images?.length > 0 && (
                      <div className="grid grid-cols-3 gap-2 mt-2 rounded-xl overflow-hidden">
                        {r.images.map((img: string, idx: number) => (
                          <img key={idx} src={img} alt="" className="w-full h-24 object-cover rounded-lg" />
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'nearby' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-bold mb-3">🏨 Nearby Hotels</h3>
                <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
                  {hotels.slice(0, 4).map((h: any) => (
                    <div key={h.id} onClick={() => navigate(`/hotel/${h.id}`)} className="min-w-[200px] glass-card overflow-hidden cursor-pointer">
                      <img src={h.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=300&fit=crop'} alt={h.name} className="w-full h-24 object-cover" />
                      <div className="p-2">
                        <h4 className="font-semibold text-xs">{h.name}</h4>
                        <p className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>₹{h.price_per_night}/night</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-bold mb-3">🏛️ Nearby Attractions</h3>
                <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
                  {attractions.slice(0, 4).map((a: any) => (
                    <div key={a.id} onClick={() => navigate(`/tourist/${a.id}`)} className="min-w-[200px] glass-card overflow-hidden cursor-pointer">
                      <img src={a.images?.[0] || 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=300&fit=crop'} alt={a.name} className="w-full h-24 object-cover" />
                      <div className="p-2">
                        <h4 className="font-semibold text-xs">{a.name}</h4>
                        <p className="text-[10px] capitalize" style={{ color: 'var(--text-secondary)' }}>{a.category}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

const InfoRow = ({ icon, label, value }: any) => (
  <div className="flex items-center gap-3 text-sm">
    <span style={{ color: 'var(--text-secondary)' }}>{icon}</span>
    <span style={{ color: 'var(--text-secondary)' }}>{label}:</span>
    <span className="font-medium">{value}</span>
  </div>
);

export default FoodDetails;
