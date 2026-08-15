import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Navigation, Search as SearchIcon, SlidersHorizontal } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { ParkingCard } from '../../components/ParkingCard';
import { PageLoader } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';

const DEFAULT_LOCATION = { lat: 17.3871, lon: 78.4911 };

export default function Home() {
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState(DEFAULT_LOCATION);
  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const fetchLots = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/parking/search', {
          params: {
            lat: location.lat,
            lon: location.lon,
            sort: 'nearest',
            slotsAvailable: 'true',
          },
        });
        setLots(data);
      } catch (error) {
        // handled by interceptor message
      } finally {
        setLoading(false);
      }
    };
    fetchLots();
  }, [location]);

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocation(DEFAULT_LOCATION);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lon: pos.coords.longitude });
      },
      () => setLocation(DEFAULT_LOCATION),
      { timeout: 8000 }
    );
  };

  const submitSearch = (e) => {
    e.preventDefault();
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {greeting}, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-500">Find parking before you reach</p>
        </div>
      </div>

      <form onSubmit={submitSearch} className="card p-4 sm:p-5">
        <label className="label">Where are you going?</label>
        <div className="relative">
          <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-brand-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Area, location or parking name"
            className="input !rounded-2xl !py-3 !pl-11 !text-base"
          />
        </div>
        <div className="mt-3 flex gap-2">
          <button type="submit" className="btn-primary flex-1 !py-3">
            <SearchIcon className="h-4 w-4" /> Search Parking
          </button>
          <button
            type="button"
            onClick={useCurrentLocation}
            className="btn-secondary !py-3"
            title="Use current location"
          >
            <Navigation className="h-4 w-4 text-brand-600" />
            <span className="hidden sm:inline">Use Current Location</span>
          </button>
        </div>
      </form>

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">Nearby Parking</h2>
        <button
          onClick={() => navigate('/search')}
          className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline"
        >
          <SlidersHorizontal className="h-4 w-4" /> View all
        </button>
      </div>

      {loading ? (
        <PageLoader label="Finding nearby parking..." />
      ) : lots.length === 0 ? (
        <EmptyState
          title="No parking found nearby"
          description="Try searching by area or location instead."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {lots.map((lot) => (
            <ParkingCard key={lot._id} lot={lot} />
          ))}
        </div>
      )}
    </div>
  );
}