import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface AnimatedCardProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export const AnimatedCard = ({ children, delay = 0, className = '', hover = true, onClick }: AnimatedCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, delay }}
      whileHover={hover ? { y: -8, scale: 1.02 } : {}}
      onClick={onClick}
      className={`relative overflow-hidden rounded-2xl backdrop-blur-xl bg-white/10 border border-white/20 shadow-2xl ${
        hover ? 'cursor-pointer' : ''
      } ${className}`}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
};

export const GradientCard = ({ children, delay = 0, gradient = 'from-cyan-500/20 via-purple-500/20 to-pink-500/20', className = '' }: any) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay }}
      whileHover={{ scale: 1.05, y: -10 }}
      className={`relative rounded-2xl overflow-hidden group ${className}`}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} blur-2xl group-hover:blur-3xl transition-all duration-500`} />
      <div className="relative z-10 backdrop-blur-xl bg-white/10 border border-white/30 p-6 rounded-2xl h-full">
        {children}
      </div>
    </motion.div>
  );
};
