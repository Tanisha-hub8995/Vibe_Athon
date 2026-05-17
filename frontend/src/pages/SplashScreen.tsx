import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const SplashScreen = () => {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const hasOnboarded = localStorage.getItem('foodtrail-onboarded');
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(() => navigate(hasOnboarded ? '/home' : '/onboarding'), 300);
          return 100;
        }
        return prev + 4;
      });
    }, 60);
    return () => clearInterval(timer);
  }, [navigate]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
      {/* Ambient blobs */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-brand-orange/20 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-brand-purple/20 rounded-full blur-[120px]" />

      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15, duration: 0.8 }}
        className="w-24 h-24 rounded-3xl gradient-bg-primary flex items-center justify-center mb-8 shadow-2xl"
      >
        <MapPin className="w-12 h-12 text-white" />
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-4xl font-black gradient-text mb-2"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        FoodTrail AI
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="text-sm mb-12"
        style={{ color: 'var(--text-secondary)' }}
      >
        Discover Authentic Food Culture
      </motion.p>

      <motion.div
        initial={{ opacity: 0, width: 0 }}
        animate={{ opacity: 1, width: '12rem' }}
        transition={{ delay: 0.8 }}
        className="h-1 rounded-full overflow-hidden"
        style={{ background: 'var(--bg-elevated)' }}
      >
        <motion.div
          className="h-full rounded-full gradient-bg-primary"
          style={{ width: `${progress}%` }}
          transition={{ duration: 0.1 }}
        />
      </motion.div>
    </div>
  );
};

export default SplashScreen;
