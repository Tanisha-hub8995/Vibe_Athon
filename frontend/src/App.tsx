import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { useAuthStore } from '@/store/useAuthStore';

import Navbar from '@/components/layout/Navbar';
import BottomNav from '@/components/layout/BottomNav';

import SplashScreen from '@/pages/SplashScreen';
import Onboarding from '@/pages/Onboarding';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Home from '@/pages/Home';
import Explore from '@/pages/Explore';
import FoodDetails from '@/pages/FoodDetails';
import HotelDetails from '@/pages/HotelDetails';
import TouristDetails from '@/pages/TouristDetails';
import AIChat from '@/pages/AIChat';
import FoodTrails from '@/pages/FoodTrails';
import TrailDetails from '@/pages/TrailDetails';
import Profile from '@/pages/Profile';
import SearchPage from '@/pages/SearchPage';
import Settings from '@/pages/Settings';
import Community from '@/pages/Community';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 5 * 60 * 1000, retry: 1 },
  },
});

function AppContent() {
  const checkAuth = useAuthStore((state) => state.checkAuth);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <div className="min-h-screen flex flex-col relative" style={{ background: 'var(--bg-primary)' }}>
      <Navbar />

      <main className="flex-1 md:pt-16">
        <Routes>
          <Route path="/" element={<SplashScreen />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/home" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/food/:id" element={<FoodDetails />} />
          <Route path="/hotel/:id" element={<HotelDetails />} />
          <Route path="/tourist/:id" element={<TouristDetails />} />
          <Route path="/chat" element={<AIChat />} />
          <Route path="/trails" element={<FoodTrails />} />
          <Route path="/trails/:id" element={<TrailDetails />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/community" element={<Community />} />
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </main>

      <BottomNav />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <Router>
          <AppContent />
        </Router>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
