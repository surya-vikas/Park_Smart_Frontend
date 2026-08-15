import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  MapPin,
  Clock,
  Star,
  Navigation,
  Phone,
  CalendarCheck,
  Car,
  ShieldCheck,
  Zap,
  ChevronLeft,
} from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useRealtime } from '../../context/RealtimeContext';
import { ParkingMap } from '../../components/ParkingMap';
import { RatingStars } from '../../components/ui/RatingStars';
import { PageLoader } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatINR } from '../../utils/format';

const facilityIcons = {
  CCTV: ShieldCheck,
  Security: ShieldCheck,
  Covered: Car,
  'EV Charging': Zap,
  '24x7': Clock,
};

export default function ParkingDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [lot, setLot] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [lotRes, reviewRes] = await Promise.all([
          api.get(`/parking/${id}`),
          api.get(`/reviews/parking/${id}`),
        ]);
        setLot(lotRes.data);
        setReviews(reviewRes.data);
      } catch (error) {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const { subscribe } = useRealtime();
  useEffect(() => {
    const unsubscribe = subscribe(id, () => {
      api.get(`/parking/${id}`).then(({ data }) => setLot(data)).catch(() => {});
    });
    return unsubscribe;
  }, [id, subscribe]);

  if (loading) return <PageLoader label="Loading parking..." />;
  if (!lot) return <EmptyState title="Parking not found" />;

  return (
    <div className="space-y-5">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-brand-600"
      >
        <ChevronLeft className="h-4 w-4" /> Back
      </button>

      <div className="card overflow-hidden">
        <div className="relative h-56 sm:h-72">
          {lot.image ? (
            <img src={lot.image} alt={lot.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-500 to-brand-700 text-white">
              <Car className="h-16 w-16" />
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/80 to-transparent p-4">
            <h1 className="text-2xl font-extrabold text-white">{lot.name}</h1>
            <p className="mt-0.5 flex items-center gap-1 text-sm text-white/90">
              <MapPin className="h-4 w-4" /> {lot.address}, {lot.area}, {lot.city}
            </p>
          </div>
        </div>

        <div className="grid gap-6 p-5 sm:grid-cols-2 sm:p-6">
          <div>
            <h2 className="font-bold text-slate-900">Overview</h2>
            {lot.description && <p className="mt-2 text-sm text-slate-600">{lot.description}</p>}

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="flex items-center gap-1 text-xs text-slate-500">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> Rating
                </p>
                <p className="mt-1 font-bold text-slate-900">{lot.rating || 'New'}</p>
                <p className="text-xs text-slate-400">{lot.ratingCount || 0} reviews</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Availability</p>
                <p className="mt-1 font-bold text-emerald-600">{lot.availableSlots} slots</p>
                <p className="text-xs text-slate-400">of {lot.totalSlots} total</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="flex items-center gap-1 text-xs text-slate-500">
                  <Clock className="h-3.5 w-3.5" /> Hours
                </p>
                <p className="mt-1 font-bold text-slate-900">{lot.openingTime}–{lot.closingTime}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Price</p>
                <p className="mt-1 font-bold text-brand-600">{formatINR(lot.pricePerHour)}/hr</p>
              </div>
            </div>

            <div className="mt-4">
              <h3 className="text-sm font-semibold text-slate-700">Facilities</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {lot.facilities?.length ? (
                  lot.facilities.map((f) => {
                    const Icon = facilityIcons[f] || ShieldCheck;
                    return (
                      <span key={f} className="inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-2.5 py-1.5 text-xs font-semibold text-brand-700">
                        <Icon className="h-3.5 w-3.5" /> {f}
                      </span>
                    );
                  })
                ) : (
                  <span className="text-sm text-slate-400">No facilities listed</span>
                )}
              </div>
            </div>

            {lot.contactNumber && (
              <p className="mt-4 flex items-center gap-2 text-sm text-slate-600">
                <Phone className="h-4 w-4 text-brand-600" /> {lot.contactNumber}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-900">Location</h2>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${lot.latitude},${lot.longitude}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline"
              >
                <Navigation className="h-4 w-4" /> Navigate
              </a>
            </div>
            <div className="mt-3 h-56 overflow-hidden rounded-2xl sm:h-64">
              <ParkingMap lots={[lot]} center={[lot.latitude, lot.longitude]} zoom={15} />
            </div>
            <p className="mt-2 text-xs text-slate-400">
              {lot.latitude.toFixed(5)}, {lot.longitude.toFixed(5)}
            </p>
          </div>
        </div>

        <div className="border-t border-slate-100 p-5 sm:p-6">
          <button
            onClick={() => navigate(`/parking/${id}/book`)}
            className="btn-primary w-full py-3.5 text-base"
            disabled={lot.availableSlots <= 0}
          >
            <CalendarCheck className="h-5 w-5" />
            {lot.availableSlots > 0 ? 'Book Parking' : 'No Slots Available'}
          </button>
        </div>
      </div>

      <div className="card p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-slate-900">Reviews</h2>
          {user && (
            <Link to="/bookings" className="text-sm font-semibold text-brand-600 hover:underline">
              Review from your bookings
            </Link>
          )}
        </div>
        <div className="mt-4 space-y-4">
          {reviews.length === 0 ? (
            <EmptyState title="No reviews yet" description="Be the first to review this parking after your visit." />
          ) : (
            reviews.map((r) => (
              <div key={r._id} className="border-b border-slate-100 pb-4 last:border-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                      {(r.user?.name || 'U').charAt(0).toUpperCase()}
                    </span>
                    <span className="text-sm font-semibold text-slate-800">{r.user?.name || 'User'}</span>
                  </div>
                  <RatingStars rating={r.rating} size={14} />
                </div>
                {r.comment && <p className="mt-2 text-sm text-slate-600">{r.comment}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}