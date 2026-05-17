import { NavLink, useLocation } from 'react-router-dom';
import { Home, Compass, MessageSquare, Route, Users } from 'lucide-react';
import { motion } from 'framer-motion';

const navItems = [
  { to: '/home', icon: Home, label: 'Home' },
  { to: '/explore', icon: Compass, label: 'Explore' },
  { to: '/chat', icon: MessageSquare, label: 'AI Chat' },
  { to: '/community', icon: Users, label: 'Social' },
  { to: '/trails', icon: Route, label: 'Trails' },
];

const BottomNav = () => {
  const location = useLocation();
  const hiddenPaths = ['/', '/login', '/register', '/onboarding'];
  if (hiddenPaths.includes(location.pathname)) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden" style={{ background: 'var(--bg-secondary)' }}>
      <div className="flex items-center justify-around h-16 border-t" style={{ borderColor: 'var(--border-color)' }}>
        {navItems.map((item) => {
          const isActive = location.pathname === item.to || location.pathname.startsWith(item.to + '/');
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className="flex flex-col items-center gap-0.5 py-1 px-3 relative"
            >
              {isActive && (
                <motion.div
                  layoutId="bottomnav-indicator"
                  className="absolute -top-0.5 w-8 h-0.5 rounded-full bg-brand-orange"
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}
              <item.icon
                className={`w-5 h-5 transition-colors ${isActive ? 'text-brand-orange' : ''}`}
                style={{ color: isActive ? undefined : 'var(--text-secondary)' }}
              />
              <span
                className={`text-[10px] font-medium transition-colors ${isActive ? 'text-brand-orange' : ''}`}
                style={{ color: isActive ? undefined : 'var(--text-secondary)' }}
              >
                {item.label}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
