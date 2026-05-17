import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Search, Layers, Navigation, X } from 'lucide-react';
import { useLocationStore } from '@/store/useLocationStore';
import PlaceCard from '@/components/ui/PlaceCard';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import api from '@/services/api';
import L from 'leaflet';

// Custom marker icons
const createIcon = (color: string) => new L.DivIcon({
  className: 'custom-marker',
  html: `<div style="width:32px;height:32px;border-radius:50%;background:${color};border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;"></div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

const foodIcon = createIcon('#FF6B35');
const hotelIcon = createIcon('#8338EC');
const touristIcon = createIcon('#06D6A0');
const userIcon = createIcon('#3B82F6');

const FlyToLocation = ({ lat, lng }: { lat: number; lng: number }) => {
  const map = useMap();
  useEffect(() => {
    map.flyTo([lat, lng], 14, { duration: 1.5 });
  }, [lat, lng, map]);
  return null;
};

const tabs = ['Foods', 'Hotels', 'Attractions'];

const Explore = () => {
  const navigate = useNavigate();
  const { lat, lng, requestLocation } = useLocationStore();
  const [activeTab, setActiveTab] = useState('Foods');
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showList, setShowList] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const coords = { lat: lat || 22.5726, lng: lng || 88.3639 };

  useEffect(() => { requestLocation(); }, []);

  useEffect(() => {
    fetchItems();
  }, [activeTab, lat, lng]);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const endpoints: Record<string, string> = {
        Foods: '/places/nearby',
        Hotels: '/hotels/nearby',
        Attractions: '/attractions/nearby',
      };
      const res = await api.get(endpoints[activeTab], { params: coords });
      setItems(res.data);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const getIcon = () => ({ Foods: foodIcon, Hotels: hotelIcon, Attractions: touristIcon }[activeTab] || foodIcon);
  const getDetailRoute = (id: number) => ({ Foods: `/food/${id}`, Hotels: `/hotel/${id}`, Attractions: `/tourist/${id}` }[activeTab] || `/food/${id}`);

  return (
    <div className="h-[calc(100vh-4rem)] md:h-screen flex flex-col relative">
      {/* Map Controls */}
      <div className="absolute top-3 left-3 right-3 z-[1000] flex flex-col gap-3">
        {/* Search */}
        <div className="glass-panel !rounded-2xl flex items-center px-4 py-2.5">
          <Search className="w-4 h-4 mr-3 flex-shrink-0" style={{ color: 'var(--text-secondary)' }} />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search this area..."
            className="flex-1 bg-transparent outline-none text-sm"
            style={{ color: 'var(--text-primary)' }}
          />
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                activeTab === tab ? 'gradient-bg-primary text-white shadow-lg' : 'glass-panel'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        <MapContainer
          center={[coords.lat, coords.lng]}
          zoom={14}
          style={{ height: '100%', width: '100%' }}
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FlyToLocation lat={coords.lat} lng={coords.lng} />

          {/* User location */}
          <Marker position={[coords.lat, coords.lng]} icon={userIcon}>
            <Popup><strong>You are here</strong></Popup>
          </Marker>

          {/* Place markers */}
          {items.map((item: any) => (
            <Marker
              key={item.id}
              position={[item.lat, item.lng]}
              icon={getIcon()}
              eventHandlers={{ click: () => navigate(getDetailRoute(item.id)) }}
            >
              <Popup>
                <div style={{ minWidth: 150 }}>
                  <strong>{item.name}</strong>
                  <p style={{ fontSize: 12, margin: '4px 0' }}>{item.cuisine_type || item.hotel_type || item.category || ''}</p>
                  <span style={{ fontSize: 11, color: '#FF6B35', cursor: 'pointer' }}>View Details →</span>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Toggle List View */}
        <button
          onClick={() => setShowList(!showList)}
          className="absolute bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[1000] glass-panel !rounded-full px-6 py-3 flex items-center gap-2 text-sm font-semibold"
        >
          <Layers className="w-4 h-4" />
          {showList ? 'Map View' : `List View (${items.length})`}
        </button>
      </div>

      {/* Bottom Sheet List */}
      {showList && (
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          className="absolute bottom-0 left-0 right-0 z-[1001] max-h-[60vh] overflow-y-auto rounded-t-3xl p-4"
          style={{ background: 'var(--bg-secondary)', borderTop: '1px solid var(--border-color)' }}
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold">{activeTab} ({items.length})</h3>
            <button onClick={() => setShowList(false)}><X className="w-5 h-5" /></button>
          </div>
          {loading ? <LoadingSkeleton variant="list" count={5} /> : (
            <div className="space-y-3 pb-20">
              {items.map((item: any) => (
                <div
                  key={item.id}
                  onClick={() => navigate(getDetailRoute(item.id))}
                  className="flex gap-3 p-3 rounded-xl cursor-pointer transition-colors hover:bg-[var(--glass-hover)]"
                  style={{ border: '1px solid var(--glass-border)' }}
                >
                  <img src={item.images?.[0] || 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=200&fit=crop'} alt={item.name} className="w-16 h-16 rounded-lg object-cover" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-sm">{item.name}</h4>
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{item.cuisine_type || item.hotel_type || item.category}</p>
                    <div className="flex items-center gap-2 mt-1">
                      {item.rating && <span className="text-xs font-semibold">⭐ {item.rating}</span>}
                      {item.price_per_night && <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>₹{item.price_per_night}/night</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default Explore;
