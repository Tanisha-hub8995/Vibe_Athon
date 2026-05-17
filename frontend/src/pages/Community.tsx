import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageCircle, Send, X, Sparkles, Users } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useNavigate } from 'react-router-dom';
import { timeAgo } from '@/lib/utils';
import ImageUpload from '@/components/ui/ImageUpload';
import api from '@/services/api';

interface Post {
  id: number;
  user_id: number;
  content: string;
  images: string[];
  place_id?: number;
  place_type: string;
  likes_count: number;
  comments_count: number;
  created_at: string;
  username?: string;
  avatar_url?: string;
  is_liked?: boolean;
}

interface Comment {
  id: number;
  user_id: number;
  post_id: number;
  content: string;
  created_at: string;
  username?: string;
  avatar_url?: string;
}

const Community = () => {
  const { isAuthenticated, user } = useAuthStore();
  const navigate = useNavigate();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [newContent, setNewContent] = useState('');
  const [postImages, setPostImages] = useState<string[]>([]);
  const [posting, setPosting] = useState(false);
  const [showComments, setShowComments] = useState<number | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/posts');
      setPosts(res.data);
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const createPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) { navigate('/login'); return; }
    if (!newContent.trim() && postImages.length === 0) return;
    setPosting(true);
    try {
      const res = await api.post('/posts', { content: newContent, images: postImages });
      setPosts(prev => [res.data, ...prev]);
      setNewContent('');
      setPostImages([]);
    } catch {}
    setPosting(false);
  };

  const toggleLike = async (postId: number) => {
    if (!isAuthenticated) { navigate('/login'); return; }
    try {
      const res = await api.post(`/posts/${postId}/like`);
      setPosts(prev => prev.map(p =>
        p.id === postId ? { ...p, likes_count: res.data.likes_count, is_liked: res.data.is_liked } : p
      ));
    } catch {}
  };

  const loadComments = async (postId: number) => {
    if (showComments === postId) { setShowComments(null); return; }
    setShowComments(postId);
    try {
      const res = await api.get(`/posts/${postId}/comments`);
      setComments(res.data);
    } catch {
      setComments([]);
    }
  };

  const submitComment = async (postId: number) => {
    if (!isAuthenticated || !newComment.trim()) return;
    try {
      const res = await api.post(`/posts/${postId}/comments`, { content: newComment });
      setComments(prev => [...prev, res.data]);
      setPosts(prev => prev.map(p =>
        p.id === postId ? { ...p, comments_count: p.comments_count + 1 } : p
      ));
      setNewComment('');
    } catch {}
  };

  return (
    <div className="min-h-screen pb-24 md:pb-8">
      <div className="max-w-2xl mx-auto px-4 pt-4 md:pt-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <div className="flex items-center gap-3 mb-1">
            <Users className="w-6 h-6 text-brand-purple" />
            <h1 className="text-3xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>Community</h1>
          </div>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Share your food discoveries with fellow foodies</p>
        </motion.div>

        {/* Create Post */}
        <motion.form
          onSubmit={createPost}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-panel p-4 mb-6"
        >
          <div className="flex gap-3">
            <div className="w-10 h-10 rounded-full gradient-bg-primary flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
              {user?.username?.[0]?.toUpperCase() || '?'}
            </div>
            <div className="flex-1">
              <textarea
                value={newContent}
                onChange={e => setNewContent(e.target.value)}
                placeholder={isAuthenticated ? "Share a food discovery, hidden gem, or review..." : "Login to share your discoveries..."}
                className="w-full bg-transparent outline-none resize-none text-sm min-h-[60px]"
                style={{ color: 'var(--text-primary)' }}
                disabled={!isAuthenticated}
                rows={2}
              />

              {/* Image Previews */}
              {postImages.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 my-3">
                  {postImages.map((img, i) => (
                    <div key={i} className="relative rounded-xl overflow-hidden aspect-video group">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setPostImages(prev => prev.filter((_, idx) => idx !== i))}
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3.5 h-3.5 text-white" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: 'var(--border-color)' }}>
                <ImageUpload
                  images={postImages}
                  onChange={setPostImages}
                  maxImages={4}
                  compact
                />
                <button
                  type="submit"
                  disabled={posting || (!newContent.trim() && postImages.length === 0) || !isAuthenticated}
                  className="px-4 py-1.5 rounded-full gradient-bg-primary text-white text-xs font-semibold disabled:opacity-50 flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3" />
                  {posting ? 'Posting...' : 'Post'}
                </button>
              </div>
            </div>
          </div>
        </motion.form>

        {/* Posts Feed */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="glass-card p-4 animate-pulse space-y-3">
                <div className="flex items-center gap-3">
                  <div className="skeleton w-10 h-10 rounded-full" />
                  <div className="space-y-1 flex-1">
                    <div className="skeleton h-4 w-24" />
                    <div className="skeleton h-3 w-16" />
                  </div>
                </div>
                <div className="skeleton h-16 w-full" />
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-2xl gradient-bg-accent mx-auto flex items-center justify-center mb-4">
              <Users className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-bold mb-2">No Posts Yet</h3>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Be the first to share a food discovery!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post, i) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card p-4"
              >
                {/* Post Header */}
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full gradient-bg-accent flex items-center justify-center text-white text-sm font-bold">
                    {post.username?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">@{post.username || 'anonymous'}</p>
                    <p className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>{timeAgo(post.created_at)}</p>
                  </div>
                </div>

                {/* Post Content */}
                <p className="text-sm leading-relaxed mb-3" style={{ color: 'var(--text-primary)' }}>{post.content}</p>

                {/* Post Images */}
                {post.images?.length > 0 && (
                  <div className={`grid gap-2 mb-3 rounded-xl overflow-hidden ${post.images.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                    {post.images.slice(0, 4).map((img, idx) => (
                      <img key={idx} src={img} alt="" className={`w-full object-cover rounded-xl ${post.images.length === 1 ? 'max-h-80' : 'h-40'}`} />
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-4 pt-2 border-t" style={{ borderColor: 'var(--border-color)' }}>
                  <button
                    onClick={() => toggleLike(post.id)}
                    className={`flex items-center gap-1.5 text-xs font-medium transition-colors ${post.is_liked ? 'text-red-400' : ''}`}
                    style={{ color: post.is_liked ? undefined : 'var(--text-secondary)' }}
                  >
                    <Heart className={`w-4 h-4 ${post.is_liked ? 'fill-current' : ''}`} />
                    {post.likes_count}
                  </button>
                  <button
                    onClick={() => loadComments(post.id)}
                    className="flex items-center gap-1.5 text-xs font-medium transition-colors"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <MessageCircle className="w-4 h-4" />
                    {post.comments_count}
                  </button>
                </div>

                {/* Comments Section */}
                <AnimatePresence>
                  {showComments === post.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden mt-3 pt-3 border-t"
                      style={{ borderColor: 'var(--border-color)' }}
                    >
                      <div className="space-y-2 mb-3">
                        {comments.length === 0 ? (
                          <p className="text-xs text-center py-2" style={{ color: 'var(--text-secondary)' }}>No comments yet</p>
                        ) : (
                          comments.map(c => (
                            <div key={c.id} className="flex gap-2">
                              <div className="w-6 h-6 rounded-full gradient-bg-primary flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
                                {c.username?.[0]?.toUpperCase() || 'U'}
                              </div>
                              <div className="flex-1">
                                <p className="text-xs"><span className="font-semibold">@{c.username}</span> {c.content}</p>
                                <p className="text-[9px]" style={{ color: 'var(--text-secondary)' }}>{timeAgo(c.created_at)}</p>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                      {isAuthenticated && (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newComment}
                            onChange={e => setNewComment(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && submitComment(post.id)}
                            placeholder="Add a comment..."
                            className="glass-input !rounded-full !py-1.5 !text-xs flex-1"
                          />
                          <button
                            onClick={() => submitComment(post.id)}
                            disabled={!newComment.trim()}
                            className="w-8 h-8 rounded-full gradient-bg-primary flex items-center justify-center text-white disabled:opacity-50"
                          >
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Community;
