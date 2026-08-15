import { useEffect, useState, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, MapPin, SlidersHorizontal, List, Map as MapIcon, X } from 'lucide-react';
import api from '../../api/client';
import { ParkingCard } from '../../components/ParkingCard';
import { ParkingMap } from '../../components/ParkingMap';
import { PageLoader } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';

const DEFAULT_LOCATION = { lat: 17.3871, lon: 78.4911 };

export default function SearchParking() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialQ = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQ);
  const [location, setLocation] = useState(DEFAULT_LOCATION);
  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('list');
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    priceMax: '',
    slotsAvailable: false,
    sort: 'nearest',
  });

  useEffect(() => {
    const q = searchParams.get('q') || '';
    setQuery(q);
  }, [searchParams]);

  const params = useMemo(() => {
    const p = {
      lat: location.lat,
      lon: location.lon,
      sort: filters.sort,
    };
    if (query) p.q = query;
    if (filters.priceMax) p.priceMax = filters.priceMax;
    if (filters.slotsAvailable) p.slotsAvailable = 'true';
    return p;
  }, [query, location, filters]);

  useEffect(() => {
    const fetchLots = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/parking/search', { params });
        setLots(data);
      } catch (error) {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    fetchLots();
  }, [params]);

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocation(DEFAULT_LOCATION);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => setLocation({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => setLocation(DEFAULT_LOCATION),
      { timeout: 8000 }
    );
  };

  const applyFilters = () => setShowFilters(false);

  const sortLabel = {
    nearest: 'Nearest',
    cheapest: 'Cheapest',
    rating: 'Highest rated',
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-900">Search Parking</h1>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              const p = new URLSearchParams(searchParams);
              if (e.target.value) p.set('q', e.target.value);
              else p.delete('q');
              setSearchParams(p, { replace: true });
            }}
            placeholder="Area, location or parking name"
            className="input pl-10"
          />
        </div>
        <button onClick={() => setShowFilters(true)} className="btn-secondary shrink-0">
          <SlidersHorizontal className="h-4 w-4" />
          <span className="hidden sm:inline">Filters</span>
        </button>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <MapPin className="h-4 w-4 text-brand-600" />
          <span className="text-sm text-slate-600">
            {location === DEFAULT_LOCATION ? 'Hyderabad (default)' : 'Your location'}
          </span>
          <button onClick={useCurrentLocation} className="text-xs font-semibold text-brand-600 hover:underline">
            Use my location
          </button>
        </div>
        <div className="flex rounded-xl bg-slate-200 p-1">
          <button
            onClick={() => setView('list')}
            className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              view === 'list' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
            }`}
          >
            <List className="h-3.5 w-3.5" /> List
          </button>
          <button
            onClick={() => setView('map')}
            className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              view === 'map' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" /> Map
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="badge bg-slate-200 text-slate-600">Sort: {sortLabel[filters.sort]}</span>
        {filters.priceMax && (
          <span className="badge bg-slate-200 text-slate-600">
            Max ₹{filters.priceMax}
            <button onClick={() => setFilters({ ...filters, priceMax: '' })}>
              <X className="h-3 w-3" />
            </button>
          </span>
        )}
        {filters.slotsAvailable && (
          <span className="badge bg-emerald-100 text-emerald-700">
            Slots available
            <button onClick={() => setFilters({ ...filters, slotsAvailable: false })}>
              <X className="h-3 w-3" />
            </button>
          </span>
        )}
      </div>

      {loading ? (
        <PageLoader label="Searching parking..." />
      ) : view === 'map' ? (
        <div className="card h-[60vh] overflow-hidden p-0">
          <ParkingMap
            lots={lots}
            onSelect={(lot) => navigate(`/parking/${lot._id}`)}
          />
        </div>
      ) : lots.length === 0 ? (
        <EmptyState title="No parking found" description="Try adjusting your search or filters." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {lots.map((lot) => (
            <ParkingCard key={lot._id} lot={lot} />
          ))}
        </div>
      )}

      <Modal open={showFilters} onClose={() => setShowFilters(false)} title="Filters">
        <div className="space-y-5">
          <div>
            <label className="label">Sort by</label>
            <div className="grid grid-cols-3 gap-2">
              {['nearest', 'cheapest', 'rating'].map((s) => (
                <button
                  key={s}
                  onClick={() => setFilters({ ...filters, sort: s })}
                  className={`rounded-xl px-3 py-2.5 text-sm font-semibold ring-1 ring-inset ${
                    filters.sort === s
                      ? 'bg-brand-600 text-white ring-brand-600'
                      : 'bg-white text-slate-600 ring-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {sortLabel[s]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Max price per hour (₹)</label>
            <select
              value={filters.priceMax}
              onChange={(e) => setFilters({ ...filters, priceMax: e.target.value })}
              className="input"
            >
              <option value="">Any price</option>
              <option value="30">Under ₹30</option>
              <option value="50">Under ₹50</option>
              <option value="70">Under ₹70</option>
              <option value="100">Under ₹100</option>
            </select>
          </div>

          <label className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
            <input
              type="checkbox"
              checked={filters.slotsAvailable}
              onChange={(e) => setFilters({ ...filters, slotsAvailable: e.target.checked })}
              className="h-5 w-5 rounded accent-brand-600"
            />
            <span className="text-sm font-medium text-slate-700">Show only lots with available slots</span>
          </label>

          <button onClick={applyFilters} className="btn-primary w-full">
            Apply Filters
          </button>
        </div>
      </Modal>
    </div>
  );
}