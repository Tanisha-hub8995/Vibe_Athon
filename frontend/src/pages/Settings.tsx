import { useTheme } from '@/contexts/ThemeContext';
import { useAuthStore } from '@/store/useAuthStore';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sun, Moon, ArrowLeft, Globe, Bell, Shield, Info, LogOut } from 'lucide-react';

const Settings = () => {
  const { theme, toggleTheme } = useTheme();
  const { logout } = useAuthStore();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen pb-24 md:pb-8">
      <div className="max-w-2xl mx-auto px-4 pt-4 md:pt-8">
        <div className="flex items-center gap-3 mb-8">
          <button onClick={() => navigate(-1)} className="p-2"><ArrowLeft className="w-5 h-5" /></button>
          <h1 className="text-2xl font-bold">Settings</h1>
        </div>

        <div className="space-y-2">
          {/* Theme Toggle */}
          <div className="flex items-center justify-between p-4 rounded-xl" style={{ border: '1px solid var(--glass-border)' }}>
            <div className="flex items-center gap-3">
              {theme === 'dark' ? <Moon className="w-5 h-5 text-brand-purple" /> : <Sun className="w-5 h-5 text-brand-yellow" />}
              <div>
                <p className="font-medium text-sm">Theme</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</p>
              </div>
            </div>
            <button
              onClick={toggleTheme}
              className={`w-12 h-7 rounded-full transition-colors relative ${theme === 'dark' ? 'bg-brand-purple' : 'bg-brand-yellow'}`}
            >
              <motion.div
                className="w-5 h-5 rounded-full bg-white absolute top-1"
                animate={{ left: theme === 'dark' ? '26px' : '4px' }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            </button>
          </div>

          {[
            { icon: <Bell className="w-5 h-5" />, label: 'Notifications', subtitle: 'Manage notification preferences' },
            { icon: <Globe className="w-5 h-5" />, label: 'Language', subtitle: 'English' },
            { icon: <Shield className="w-5 h-5" />, label: 'Privacy & Security', subtitle: 'Manage your data' },
            { icon: <Info className="w-5 h-5" />, label: 'About FoodTrail AI', subtitle: 'Version 1.0.0 · TECHNOTHON 2026' },
          ].map((item, i) => (
            <button key={i} className="w-full flex items-center gap-3 p-4 rounded-xl text-left transition-colors hover:bg-[var(--glass-hover)]" style={{ border: '1px solid var(--glass-border)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>{item.icon}</span>
              <div className="flex-1">
                <p className="font-medium text-sm">{item.label}</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{item.subtitle}</p>
              </div>
            </button>
          ))}

          <button onClick={() => { logout(); navigate('/'); }} className="w-full flex items-center gap-3 p-4 rounded-xl text-left text-red-400 transition-colors hover:bg-red-500/10 mt-4" style={{ border: '1px solid var(--glass-border)' }}>
            <LogOut className="w-5 h-5" />
            <span className="font-medium text-sm">Log Out</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
