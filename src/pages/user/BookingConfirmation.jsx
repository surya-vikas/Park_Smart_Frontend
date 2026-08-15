import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  CheckCircle2,
  MapPin,
  Clock,
  Car,
  CalendarCheck,
  KeyRound,
  Copy,
  Navigation,
} from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { PageLoader } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatDateTime, formatDuration, formatINR } from '../../utils/format';

export default function BookingConfirmation() {
  const { id } = useParams();
  const toast = useToast();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const { data } = await api.get(`/bookings/${id}`);
        setBooking(data);
      } catch (error) {
        toast.error(error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchBooking();
  }, [id]);

  const copy = (text) => {
    navigator.clipboard?.writeText(text);
    toast.info('Copied to clipboard');
  };

  if (loading) return <PageLoader />;
  if (!booking) return <EmptyState title="Booking not found" />;

  const qrValue = JSON.stringify({
    bookingId: booking.bookingId,
    slot: booking.slotNumber,
    parking: booking.parking?.name,
    entryOtp: booking.entryOtp,
  });

  return (
    <div className="mx-auto max-w-lg space-y-5">
      <div className="text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
          <CheckCircle2 className="h-9 w-9 text-emerald-600" />
        </span>
        <h1 className="mt-3 text-2xl font-extrabold text-slate-900">Booking Confirmed!</h1>
        <p className="mt-1 text-sm text-slate-500">
          Show this QR or the entry OTP at the parking entrance.
        </p>
      </div>

      <div className="card p-6 text-center">
        <QRCodeSVG value={qrValue} size={176} className="mx-auto rounded-xl" />
        <p className="mt-3 font-mono text-lg font-bold tracking-widest text-slate-900">
          {booking.bookingId}
        </p>
        <button
          onClick={() => copy(booking.bookingId)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
        >
          <Copy className="h-3.5 w-3.5" /> Copy booking ID
        </button>
      </div>

      <div className="card p-5">
        <div className="space-y-3 text-sm">
          <div className="flex items-start justify-between">
            <span className="flex items-center gap-2 text-slate-500">
              <MapPin className="h-4 w-4" /> Parking
            </span>
            <span className="max-w-[60%] text-right font-semibold text-slate-800">
              {booking.parking?.name}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Slot</span>
            <span className="badge bg-brand-100 text-brand-700">{booking.slotNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="flex items-center gap-2 text-slate-500">
              <Car className="h-4 w-4" /> Vehicle
            </span>
            <span className="font-semibold text-slate-800">{booking.vehicleNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="flex items-center gap-2 text-slate-500">
              <Clock className="h-4 w-4" /> Duration
            </span>
            <span className="font-semibold text-slate-800">{formatDuration(booking.durationHours)}</span>
          </div>
          <div className="flex justify-between">
            <span className="flex items-center gap-2 text-slate-500">
              <CalendarCheck className="h-4 w-4" /> Start
            </span>
            <span className="font-semibold text-slate-800">{formatDateTime(booking.startTime)}</span>
          </div>
          <div className="flex justify-between border-t border-slate-100 pt-3">
            <span className="font-bold text-slate-800">Amount</span>
            <span className="font-bold text-brand-600">{formatINR(booking.amount)}</span>
          </div>
          <div className="flex justify-between border-t border-slate-100 pt-3">
            <span className="flex items-center gap-2 text-slate-500">
              <KeyRound className="h-4 w-4" /> Entry OTP
            </span>
            <button
              onClick={() => copy(booking.entryOtp)}
              className="flex items-center gap-1 font-mono text-lg font-bold tracking-[0.3em] text-slate-900 hover:text-brand-600"
            >
              {booking.entryOtp} <Copy className="h-3.5 w-3.5 text-slate-400" />
            </button>
          </div>
        </div>
      </div>

      {booking.parking?.latitude && (
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${booking.parking.latitude},${booking.parking.longitude}`}
          target="_blank"
          rel="noreferrer"
          className="btn-primary w-full"
        >
          <Navigation className="h-4 w-4" /> Navigate to Parking
        </a>
      )}

      <div className="flex gap-3">
        <Link to="/bookings" className="btn-secondary flex-1">
          My Bookings
        </Link>
        <Link
          to={`/parking/${booking.parking?._id}`}
          className="btn-secondary flex-1"
        >
          View Parking
        </Link>
      </div>
    </div>
  );
}