import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Utensils, Sparkles, ChevronRight, ChevronLeft } from 'lucide-react';

const slides = [
  {
    icon: <MapPin className="w-16 h-16 text-brand-orange" />,
    title: 'Discover Hidden Gems',
    description: 'Find authentic regional food spots, family-run restaurants, and street food treasures near you.',
    gradient: 'from-brand-orange/20 to-transparent',
  },
  {
    icon: <Sparkles className="w-16 h-16 text-brand-purple" />,
    title: 'AI-Powered Journeys',
    description: 'Let our AI assistant create personalized food trails and travel itineraries tailored to your taste.',
    gradient: 'from-brand-purple/20 to-transparent',
  },
  {
    icon: <Utensils className="w-16 h-16 text-brand-cyan" />,
    title: 'Share & Explore',
    description: 'Join a community of food lovers. Share your discoveries and follow curated food trails.',
    gradient: 'from-brand-cyan/20 to-transparent',
  },
];

const Onboarding = () => {
  const [current, setCurrent] = useState(0);
  const navigate = useNavigate();

  const finish = () => {
    localStorage.setItem('foodtrail-onboarded', 'true');
    navigate('/home');
  };

  const next = () => {
    if (current < slides.length - 1) setCurrent(current + 1);
    else finish();
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col" style={{ background: 'var(--bg-primary)' }}>
      <div className="flex justify-end p-6">
        <button onClick={finish} className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
          Skip
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
            className="text-center max-w-md"
          >
            <div className={`w-32 h-32 rounded-full bg-gradient-to-b ${slides[current].gradient} flex items-center justify-center mx-auto mb-10`}>
              {slides[current].icon}
            </div>
            <h2 className="text-3xl font-bold mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              {slides[current].title}
            </h2>
            <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {slides[current].description}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="p-8 flex items-center justify-between">
        <div className="flex gap-2">
          {slides.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === current ? 'w-8 bg-brand-orange' : 'w-2 bg-[var(--bg-elevated)]'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-3">
          {current > 0 && (
            <button onClick={() => setCurrent(current - 1)} className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          <button
            onClick={next}
            className="h-12 px-8 rounded-full gradient-bg-primary text-white font-semibold flex items-center gap-2"
          >
            {current === slides.length - 1 ? 'Get Started' : 'Next'}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
