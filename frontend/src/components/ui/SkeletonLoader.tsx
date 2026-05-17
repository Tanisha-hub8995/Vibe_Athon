import { motion } from 'framer-motion';

const shimmerAnimation = {
  initial: { backgroundPosition: '1000px 0' },
  animate: {
    backgroundPosition: '-1000px 0',
    transition: {
      repeat: Infinity,
      duration: 2,
      repeatType: 'loop' as const,
    },
  },
};

export const SkeletonLoader = ({ count = 6, type = 'card' }) => {
  const skeletons = Array.from({ length: count }, (_, i) => i);

  if (type === 'card') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {skeletons.map((idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: idx * 0.05 }}
            className="rounded-2xl overflow-hidden"
          >
            {/* Image Skeleton */}
            <motion.div
              {...shimmerAnimation}
              className="h-44 bg-gradient-to-r from-gray-700 via-gray-600 to-gray-700"
              style={{
                backgroundSize: '1000px 100%',
              }}
            />
            {/* Content Skeleton */}
            <div className="p-4 space-y-3 glass-card">
              <motion.div
                {...shimmerAnimation}
                className="h-4 bg-gradient-to-r from-gray-700 via-gray-600 to-gray-700 rounded-full w-3/4"
                style={{ backgroundSize: '1000px 100%' }}
              />
              <motion.div
                {...shimmerAnimation}
                className="h-3 bg-gradient-to-r from-gray-700 via-gray-600 to-gray-700 rounded-full w-1/2"
                style={{ backgroundSize: '1000px 100%' }}
              />
              <motion.div
                {...shimmerAnimation}
                className="h-3 bg-gradient-to-r from-gray-700 via-gray-600 to-gray-700 rounded-full w-full"
                style={{ backgroundSize: '1000px 100%' }}
              />
            </div>
          </motion.div>
        ))}
      </div>
    );
  }

  return null;
};

export const PulseLoader = () => {
  return (
    <div className="flex items-center justify-center gap-2">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          animate={{ y: [0, -10, 0] }}
          transition={{
            duration: 0.6,
            repeat: Infinity,
            delay: i * 0.2,
            repeatType: 'loop' as const,
          }}
          className="w-3 h-3 rounded-full bg-gradient-to-r from-brand-cyan to-brand-purple"
        />
      ))}
    </div>
  );
};
