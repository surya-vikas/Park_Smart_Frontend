import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarCheck, MapPin, Clock, Car } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { PageLoader } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatDateTime, formatDuration, formatINR } from '../../utils/format';

const tabs = [
  { key: 'UPCOMING', label: 'Upcoming' },
  { key: 'OCCUPIED', label: 'Active' },
  { key: 'COMPLETED', label: 'Completed' },
  { key: 'CANCELLED', label: 'Cancelled' },
];

export default function MyBookings() {
  const [tab, setTab] = useState('UPCOMING');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBookings = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/bookings/my');
        setBookings(data);
      } catch (error) {
        toast.error(error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  const filtered = bookings.filter((b) => b.status === tab);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-slate-900">My Bookings</h1>

      <div className="flex gap-1 overflow-x-auto rounded-xl bg-slate-200 p-1 scrollbar-hide">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`shrink-0 flex-1 rounded-lg px-3 py-2 text-xs font-semibold sm:text-sm ${
              tab === t.key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <PageLoader />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={`No ${tab.toLowerCase()} bookings`}
          description="Bookings will appear here once you make them."
          action={
            tab === 'UPCOMING' ? (
              <button onClick={() => navigate('/search')} className="btn-primary mt-2">
                Find Parking
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((b) => (
            <div key={b._id} className="card p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-mono text-sm font-bold text-slate-900">{b.bookingId}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-sm text-slate-500">
                    <MapPin className="h-3.5 w-3.5" /> {b.parking?.name}
                  </p>
                </div>
                <StatusBadge status={b.status} />
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <CalendarCheck className="h-3.5 w-3.5" />
                  {formatDateTime(b.startTime)}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> {formatDuration(b.durationHours)}
                </span>
                <span className="flex items-center gap-1">
                  <Car className="h-3.5 w-3.5" /> {b.vehicle?.vehicleNumber}
                </span>
                <span className="font-semibold text-brand-600">{formatINR(b.amount)}</span>
              </div>

              <button
                onClick={() => navigate(`/bookings/${b._id}`)}
                className="btn-secondary mt-3 w-full !py-2"
              >
                View Details
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}