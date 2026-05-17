import { create } from 'zustand';

interface LocationState {
  lat: number | null;
  lng: number | null;
  city: string;
  isLoading: boolean;
  error: string | null;
  requestLocation: () => void;
}

export const useLocationStore = create<LocationState>((set) => ({
  lat: null,
  lng: null,
  city: 'Kolkata',
  isLoading: false,
  error: null,

  requestLocation: () => {
    set({ isLoading: true, error: null });

    if (!navigator.geolocation) {
      set({ lat: 22.5726, lng: 88.3639, city: 'Kolkata', isLoading: false, error: 'Geolocation not supported' });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        // Try reverse geocoding for city name
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await response.json();
          const city = data.address?.city || data.address?.town || data.address?.village || 'Your Location';
          set({ lat: latitude, lng: longitude, city, isLoading: false });
        } catch {
          set({ lat: latitude, lng: longitude, isLoading: false });
        }
      },
      (error) => {
        // Default to Kolkata
        set({ lat: 22.5726, lng: 88.3639, city: 'Kolkata', isLoading: false, error: error.message });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  },
}));
