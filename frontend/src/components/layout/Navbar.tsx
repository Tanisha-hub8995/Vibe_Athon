import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from '@/contexts/ThemeContext';
import { MapPin, User, LogOut, Search, Sun, Moon, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuthStore();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const hiddenPaths = ['/', '/login', '/register', '/onboarding'];
  if (hiddenPaths.includes(location.pathname)) return null;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      className="fixed top-0 left-0 right-0 h-16 z-50 hidden md:flex items-center justify-between px-6"
      style={{
        background: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border-color)',
        backdropFilter: 'blur(20px)',
      }}
    >
      <Link to="/home" className="flex items-center gap-2 group">
        <div className="w-8 h-8 rounded-lg gradient-bg-primary flex items-center justify-center">
          <MapPin className="w-4 h-4 text-white" />
        </div>
        <span className="text-lg font-bold gradient-text">FoodTrail AI</span>
      </Link>

      <div className="flex items-center gap-1">
        {[
          { to: '/home', label: 'Home' },
          { to: '/explore', label: 'Explore' },
          { to: '/chat', label: 'AI Chat' },
          { to: '/trails', label: 'Trails' },
          { to: '/community', label: 'Community' },
        ].map(link => (
          <Link
            key={link.to}
            to={link.to}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              location.pathname === link.to
                ? 'bg-brand-orange/10 text-brand-orange'
                : 'hover:bg-[var(--glass-hover)]'
            }`}
            style={{ color: location.pathname === link.to ? undefined : 'var(--text-secondary)' }}
          >
            {link.label}
          </Link>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <Link to="/search" className="p-2 rounded-lg hover:bg-[var(--glass-hover)] transition-colors">
          <Search className="w-5 h-5" style={{ color: 'var(--text-secondary)' }} />
        </Link>

        <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-[var(--glass-hover)] transition-colors">
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 text-brand-yellow" />
          ) : (
            <Moon className="w-5 h-5 text-brand-purple" />
          )}
        </button>

        {isAuthenticated ? (
          <div className="flex items-center gap-3">
            <Link to="/profile" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <div className="w-8 h-8 rounded-full gradient-bg-accent flex items-center justify-center text-white text-sm font-bold">
                {user?.username?.[0]?.toUpperCase() || 'U'}
              </div>
            </Link>
            <button onClick={handleLogout} className="p-2 rounded-lg hover:bg-red-500/10 transition-colors text-red-400">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/login" className="px-4 py-2 text-sm font-medium rounded-lg hover:bg-[var(--glass-hover)] transition-colors" style={{ color: 'var(--text-secondary)' }}>
              Log In
            </Link>
            <Link to="/register" className="btn-primary text-sm !px-4 !py-2">
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </motion.nav>
  );
};

export default Navbar;
