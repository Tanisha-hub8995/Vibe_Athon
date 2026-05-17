import { motion } from 'framer-motion';
import { Sparkles, MapPin, Utensils, Users } from 'lucide-react';

export const HeroSection = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2, delayChildren: 0.3 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8 } },
  };

  const floatingVariants = {
    animate: {
      y: [0, -20, 0],
      transition: { duration: 4, repeat: Infinity, repeatType: 'loop' as const },
    },
  };

  return (
    <div className="relative min-h-screen overflow-hidden pt-20 pb-10">
      {/* Animated background gradients */}
      <motion.div
        className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-brand-cyan/40 to-transparent rounded-full blur-3xl"
        animate={{ x: [0, 50, 0], y: [0, 30, 0] }}
        transition={{ duration: 8, repeat: Infinity, repeatType: 'loop' as const }}
      />
      <motion.div
        className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-brand-purple/40 to-transparent rounded-full blur-3xl"
        animate={{ x: [0, -50, 0], y: [0, -30, 0] }}
        transition={{ duration: 10, repeat: Infinity, repeatType: 'loop' as const }}
      />
      <motion.div
        className="absolute top-1/2 right-1/4 w-64 h-64 bg-gradient-to-bl from-brand-orange/30 to-transparent rounded-full blur-3xl"
        animate={{ x: [0, 30, 0], y: [0, -50, 0] }}
        transition={{ duration: 12, repeat: Infinity, repeatType: 'loop' as const }}
      />

      <motion.div
        className="relative z-10 max-w-5xl mx-auto px-4 text-center"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Badge */}
        <motion.div variants={itemVariants} className="flex justify-center mb-6">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-cyan-500/20 via-purple-500/20 to-pink-500/20 border border-white/30 backdrop-blur-xl"
          >
            <Sparkles className="w-4 h-4 text-brand-cyan" />
            <span className="text-sm font-medium text-white">✨ Discover Your Food Journey</span>
          </motion.div>
        </motion.div>

        {/* Main Title */}
        <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-bold mb-6">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-brand-cyan to-brand-purple">
            Taste the World
          </span>
          <br />
          <span className="text-4xl md:text-6xl">Local & Authentic</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          variants={itemVariants}
          className="text-lg md:text-xl text-white/70 mb-8 max-w-2xl mx-auto leading-relaxed"
        >
          Discover hidden food trails, authentic regional cuisines, and meet fellow food lovers. AI-powered recommendations designed just for your palate.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <motion.button
            whileHover={{ scale: 1.05, boxShadow: '0 0 40px rgba(0, 255, 255, 0.5)' }}
            whileTap={{ scale: 0.95 }}
            className="px-8 py-4 rounded-xl bg-gradient-to-r from-brand-cyan to-brand-purple text-white font-bold text-lg shadow-lg hover:shadow-xl transition-all"
          >
            Start Exploring
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(255, 255, 255, 0.2)' }}
            whileTap={{ scale: 0.95 }}
            className="px-8 py-4 rounded-xl border-2 border-white/30 text-white font-bold text-lg backdrop-blur-xl hover:bg-white/10 transition-all"
          >
            Learn More
          </motion.button>
        </motion.div>

        {/* Feature Cards */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
          {[
            { icon: MapPin, title: 'Nearby Food', desc: 'Find the best food places around you' },
            { icon: Utensils, title: 'Famous Dishes', desc: 'Discover regional specialties' },
            { icon: Users, title: 'Community', desc: 'Connect with food enthusiasts' },
          ].map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 + idx * 0.1 }}
              whileHover={{ y: -10, scale: 1.05 }}
              className="p-6 rounded-xl backdrop-blur-xl bg-white/10 border border-white/20 hover:border-white/40 transition-all"
            >
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-brand-cyan to-brand-purple flex items-center justify-center mb-4 mx-auto">
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-bold text-white mb-2">{feature.title}</h3>
              <p className="text-sm text-white/60">{feature.desc}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Floating elements */}
        <motion.div
          variants={floatingVariants}
          animate="animate"
          className="absolute top-32 left-10 w-20 h-20 rounded-2xl bg-gradient-to-br from-brand-orange to-brand-purple/40 blur-2xl opacity-40"
        />
        <motion.div
          variants={floatingVariants}
          animate="animate"
          transition={{ delay: 1 }}
          className="absolute bottom-40 right-10 w-32 h-32 rounded-full bg-gradient-to-br from-brand-cyan to-brand-purple/30 blur-3xl opacity-30"
        />
      </motion.div>
    </div>
  );
};
