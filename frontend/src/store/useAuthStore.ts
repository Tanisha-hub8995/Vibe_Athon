import { create } from 'zustand';
import api from '../services/api';

interface User {
  id: number;
  email: string;
  username: string;
  full_name: string;
  avatar_url: string;
  bio: string;
  is_admin: boolean;
  preferences: Record<string, any>;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (email: string, username: string, password: string, full_name?: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  setUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem('foodtrail-token'),
  isAuthenticated: !!localStorage.getItem('foodtrail-token'),
  isLoading: true,

  login: async (username, password) => {
    const formData = new URLSearchParams();
    formData.append('username', username);
    formData.append('password', password);
    const response = await api.post('/auth/login', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    const { access_token, user } = response.data;
    localStorage.setItem('foodtrail-token', access_token);
    set({ user, token: access_token, isAuthenticated: true });
  },

  register: async (email, username, password, full_name = '') => {
    const response = await api.post('/auth/register', { email, username, password, full_name });
    const { access_token, user } = response.data;
    localStorage.setItem('foodtrail-token', access_token);
    set({ user, token: access_token, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem('foodtrail-token');
    set({ user: null, token: null, isAuthenticated: false });
  },

  checkAuth: async () => {
    set({ isLoading: true });
    try {
      const token = localStorage.getItem('foodtrail-token');
      if (token) {
        const response = await api.get('/auth/me');
        set({ user: response.data, isAuthenticated: true });
      } else {
        set({ isAuthenticated: false });
      }
    } catch {
      localStorage.removeItem('foodtrail-token');
      set({ user: null, token: null, isAuthenticated: false });
    } finally {
      set({ isLoading: false });
    }
  },

  setUser: (user) => set({ user }),
}));
