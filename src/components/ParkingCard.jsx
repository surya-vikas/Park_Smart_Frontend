import { MapPin, Star, Car, ShieldCheck, Wrench } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { RatingStars } from './ui/RatingStars';

export const facilityIcon = (facility) => {
  switch (facility) {
    case 'CCTV':
      return <ShieldCheck className="h-3.5 w-3.5" />;
    case 'EV Charging':
      return <Car className="h-3.5 w-3.5" />;
    case 'Maintenance':
      return <Wrench className="h-3.5 w-3.5" />;
    default:
      return <ShieldCheck className="h-3.5 w-3.5" />;
  }
};

export const ParkingCard = ({ lot, showButtons = true }) => {
  const navigate = useNavigate();

  return (
    <div className="card card-hover group overflow-hidden">
      <div className="relative h-44 overflow-hidden">
        {lot.image ? (
          <img
            src={lot.image}
            alt={lot.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-500 to-brand-700 text-white">
            <Car className="h-12 w-12" />
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-900/50 to-transparent" />
        <div className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-white/95 px-2 py-1 text-xs font-semibold text-slate-800 shadow">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          {lot.rating || 'New'}
        </div>
        {lot.distanceKm !== undefined && (
          <div className="absolute right-3 top-3 rounded-full bg-slate-900/80 px-2 py-1 text-xs font-semibold text-white">
            {lot.distanceKm} km
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate font-bold text-slate-900">{lot.name}</h3>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{lot.area || lot.city}, {lot.city}</span>
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-lg font-extrabold text-brand-600">₹{lot.pricePerHour}</p>
            <p className="text-xs text-slate-500">/ hour</p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <span className="flex items-center gap-1 text-sm text-slate-600">
            <RatingStars rating={lot.rating} size={13} />
            <span className="ml-1 text-xs text-slate-400">({lot.ratingCount || 0})</span>
          </span>
          <span className={`badge ${lot.availableSlots > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
            {lot.availableSlots > 0 ? `${lot.availableSlots} slots free` : 'Full'}
          </span>
        </div>

        {lot.facilities?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {lot.facilities.slice(0, 4).map((f) => (
              <span
                key={f}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600"
              >
                {facilityIcon(f)} {f}
              </span>
            ))}
          </div>
        )}

        {showButtons && (
          <div className="mt-4 flex gap-2">
            <button
              onClick={() => navigate(`/parking/${lot._id}`)}
              className="btn-secondary flex-1"
            >
              View
            </button>
            <button
              onClick={() => navigate(`/parking/${lot._id}`)}
              className="btn-primary flex-1"
            >
              Book
            </button>
          </div>
        )}
      </div>
    </div>
  );
};