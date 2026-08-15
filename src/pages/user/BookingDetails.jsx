import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Clock,
  Car,
  CalendarCheck,
  KeyRound,
  Navigation,
  XCircle,
  Star,
  LogIn,
  LogOut,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { PageLoader } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { RatingStars } from '../../components/ui/RatingStars';
import { formatDateTime, formatDuration, formatINR } from '../../utils/format';

export default function BookingDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user, provider } = useAuth();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [existingReview, setExistingReview] = useState(null);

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

  useEffect(() => {
    fetchBooking();
  }, [id]);

  const cancel = async () => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      const { data } = await api.post(`/bookings/${id}/cancel`);
      setBooking(data);
      toast.success('Booking cancelled');
    } catch (error) {
      toast.error(error.message);
    }
  };

  const doCheckIn = async () => {
    try {
      const { data } = await api.post('/bookings/check-in', { bookingId: booking.bookingId });
      setBooking(data);
      toast.success(`${data.slotNumber} checked in`);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const doCheckOut = async () => {
    try {
      const { data } = await api.post('/bookings/check-out', { bookingId: booking.bookingId });
      setBooking(data);
      toast.success(`${data.slotNumber} checked out`);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const submitReview = async () => {
    setSubmitting(true);
    try {
      await api.post('/reviews', { bookingId: id, rating, comment });
      toast.success('Thanks for your review!');
      setReviewOpen(false);
      setExistingReview({ rating, comment });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!booking) return <EmptyState title="Booking not found" />;

  const qrValue = JSON.stringify({
    bookingId: booking.bookingId,
    slot: booking.slotNumber,
    parking: booking.parking?.name,
    entryOtp: booking.entryOtp,
  });

  const isOwner = user && String(booking.user?._id) === String(user._id);
  const isProvider = provider && String(booking.provider) === String(provider._id);
  const canCancel = booking.status === 'UPCOMING' && isOwner;
  const canReview = booking.status === 'COMPLETED' && isOwner && !existingReview;
  const isProviderView = Boolean(provider);

  return (
    <div className="mx-auto max-w-lg space-y-5">
      <button onClick={() => navigate(-1)} className="text-sm font-medium text-slate-500 hover:text-brand-600">
        ← Back
      </button>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Booking Details</h1>
          <p className="font-mono text-sm text-slate-500">{booking.bookingId}</p>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      <div className="card p-5 text-center">
        <QRCodeSVG value={qrValue} size={150} className="mx-auto rounded-xl" />
        <p className="mt-3 flex items-center justify-center gap-1 text-sm text-slate-600">
          <KeyRound className="h-4 w-4" /> Entry OTP:{' '}
          <strong className="font-mono tracking-[0.3em]">{booking.entryOtp}</strong>
        </p>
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
            <span className="text-slate-500">Address</span>
            <span className="max-w-[60%] text-right text-slate-600">
              {booking.parking?.address}, {booking.parking?.city}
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
              <CalendarCheck className="h-4 w-4" /> Start
            </span>
            <span className="font-semibold text-slate-800">{formatDateTime(booking.startTime)}</span>
          </div>
          <div className="flex justify-between">
            <span className="flex items-center gap-2 text-slate-500">
              <Clock className="h-4 w-4" /> End
            </span>
            <span className="font-semibold text-slate-800">{formatDateTime(booking.endTime)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Duration</span>
            <span className="font-semibold text-slate-800">{formatDuration(booking.durationHours)}</span>
          </div>
          {booking.checkInTime && (
            <div className="flex justify-between">
              <span className="text-slate-500">Checked in</span>
              <span className="font-semibold text-slate-800">{formatDateTime(booking.checkInTime)}</span>
            </div>
          )}
          {booking.checkOutTime && (
            <div className="flex justify-between">
              <span className="text-slate-500">Checked out</span>
              <span className="font-semibold text-slate-800">{formatDateTime(booking.checkOutTime)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-slate-100 pt-3">
            <span className="font-bold text-slate-800">Amount Paid</span>
            <span className="font-bold text-brand-600">{formatINR(booking.amount)}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        {booking.parking?.latitude && (
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${booking.parking.latitude},${booking.parking.longitude}`}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary flex-1"
          >
            <Navigation className="h-4 w-4" /> Navigate
          </a>
        )}
        <Link to={isProviderView ? '/provider/bookings' : '/bookings'} className="btn-secondary flex-1">
          All Bookings
        </Link>
      </div>

      {isProviderView ? (
        <>
          {booking.status === 'UPCOMING' && (
            <button onClick={doCheckIn} className="btn-primary w-full">
              <LogIn className="h-4 w-4" /> Check-In Booking
            </button>
          )}
          {booking.status === 'OCCUPIED' && (
            <button onClick={doCheckOut} className="btn-secondary w-full">
              <LogOut className="h-4 w-4" /> Check-Out Booking
            </button>
          )}
        </>
      ) : (
        <>
          {canCancel && (
            <button onClick={cancel} className="btn-danger w-full">
              <XCircle className="h-4 w-4" /> Cancel Booking
            </button>
          )}

          {canReview && (
            <button onClick={() => setReviewOpen(true)} className="btn-primary w-full">
              <Star className="h-4 w-4" /> Rate Your Parking
            </button>
          )}
        </>
      )}

      <Modal open={reviewOpen} onClose={() => setReviewOpen(false)} title="Rate Your Parking">
        <div className="flex justify-center">
          <RatingStars rating={rating} size={32} />
        </div>
        <div className="mt-2 flex justify-center gap-1">
          {[1, 2, 3, 4, 5].map((s) => (
            <button key={s} onClick={() => setRating(s)} aria-label={`${s} stars`}>
              <Star
                size={32}
                className={`${s <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
              />
            </button>
          ))}
        </div>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          placeholder="Share your experience (optional)"
          className="input mt-4"
        />
        <button onClick={submitReview} disabled={submitting} className="btn-primary mt-4 w-full">
          {submitting ? 'Submitting...' : 'Submit Review'}
        </button>
      </Modal>
    </div>
  );
}