import { Star, Gem } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface PlaceCardProps {
  id: number;
  name: string;
  image?: string;
  rating?: number;
  cuisine?: string;
  priceRange?: number;
  distance?: string;
  type: 'food' | 'hotel' | 'tourist';
  tags?: string[];
  famousDishes?: string[];
  onClick?: () => void;
  delay?: number;
}

const typeColors = {
  food: 'bg-brand-orange/80',
  hotel: 'bg-brand-purple/80',
  tourist: 'bg-brand-cyan/80',
};

const PlaceCard = ({ name, image, rating, cuisine, priceRange, distance, type, tags, famousDishes, onClick, delay = 0 }: PlaceCardProps) => {
  const fallbackImg = 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&fit=crop';
  const isHiddenGem = tags?.includes('hidden-gem');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -10, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="glass-card overflow-hidden cursor-pointer group flex flex-col h-full shadow-lg hover:shadow-2xl transition-all duration-300"
      onClick={onClick}
    >
      {/* Image Container */}
      <div className="relative h-44 overflow-hidden">
        <motion.img
          src={image || fallbackImg}
          alt={name}
          className="w-full h-full object-cover"
          whileHover={{ scale: 1.15 }}
          transition={{ duration: 0.4 }}
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        
        {/* Type Badge */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className={cn('absolute top-3 left-3 px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase text-white backdrop-blur-md shadow-lg', typeColors[type])}
        >
          {type}
        </motion.div>

        {/* Hidden Gem Badge */}
        {isHiddenGem && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            animate={{ y: [0, -3, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase bg-gradient-to-r from-amber-500/90 to-orange-500/90 text-white backdrop-blur-md shadow-xl"
          >
            <Gem className="w-3 h-3" /> Gem
          </motion.div>
        )}

        {/* Distance Badge */}
        {distance && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg text-[10px] font-semibold bg-black/60 text-white backdrop-blur-md shadow-lg"
          >
            📍 {distance}
          </motion.div>
        )}
      </div>

      {/* Content Section */}
      <div className="p-4 flex-1 flex flex-col">
        <motion.h3
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="font-bold text-base mb-1 line-clamp-1"
          style={{ color: 'var(--text-primary)' }}
        >
          {name}
        </motion.h3>

        {/* Cuisine & Price */}
        {cuisine && (
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-xs mb-2 font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            {cuisine} {priceRange ? `· ${'₹'.repeat(priceRange)}` : ''}
          </motion.p>
        )}

        {/* Famous Dishes */}
        {famousDishes && famousDishes.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap gap-1.5 mb-3"
          >
            {famousDishes.slice(0, 2).map((dish, idx) => (
              <motion.span
                key={dish}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.25 + idx * 0.05 }}
                className="text-[10px] px-2 py-1 rounded-full bg-gradient-to-r from-brand-yellow/30 to-orange-500/20 text-brand-yellow font-semibold"
              >
                🍽️ {dish}
              </motion.span>
            ))}
            {famousDishes.length > 2 && (
              <span className="text-[10px] px-2 py-1 rounded-full bg-white/5 font-medium" style={{ color: 'var(--text-secondary)' }}>
                +{famousDishes.length - 2} more
              </span>
            )}
          </motion.div>
        )}

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="mt-auto flex items-center justify-between pt-3 border-t"
          style={{ borderColor: 'var(--border-color)' }}
        >
          {rating ? (
            <motion.div
              whileHover={{ scale: 1.1 }}
              className="flex items-center gap-1"
            >
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Star className="w-4 h-4 text-brand-yellow fill-brand-yellow" />
              </motion.div>
              <span className="text-sm font-bold">{rating}</span>
            </motion.div>
          ) : <div />}
          <motion.span
            className="text-xs font-bold text-brand-orange"
            whileHover={{ x: 5 }}
          >
            View →
          </motion.span>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default PlaceCard;
