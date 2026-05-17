import { Link } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import { motion } from 'framer-motion';

const FloatingAIButton = () => {
  return (
    <Link to="/chat">
      <motion.div
        className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-40 w-14 h-14 rounded-full gradient-bg-primary flex items-center justify-center shadow-lg cursor-pointer animate-pulse-glow"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 1, type: 'spring' }}
      >
        <MessageSquare className="w-6 h-6 text-white" />
      </motion.div>
    </Link>
  );
};

export default FloatingAIButton;
