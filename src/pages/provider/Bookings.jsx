import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, CalendarCheck, Clock, LogIn, LogOut, KeyRound } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { PageLoader } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { formatDateTime, formatINR } from '../../utils/format';

const tabs = [
  { key: 'UPCOMING', label: 'Upcoming' },
  { key: 'OCCUPIED', label: 'Active' },
  { key: 'COMPLETED', label: 'Completed' },
  { key: 'CANCELLED', label: 'Cancelled' },
];

export default function Bookings() {
  const [tab, setTab] = useState('UPCOMING');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionModal, setActionModal] = useState(null);
  const [actionInput, setActionInput] = useState('');
  const [acting, setActing] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/bookings/provider');
      setBookings(data);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const filtered = bookings.filter((b) => b.status === tab);

  const quickCheckIn = async (b) => {
    try {
      const { data } = await api.post('/bookings/check-in', { bookingId: b.bookingId });
      toast.success(`${data.slotNumber} checked in`);
      fetchBookings();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const quickCheckOut = async (b) => {
    try {
      const { data } = await api.post('/bookings/check-out', { bookingId: b.bookingId });
      toast.success(`${data.slotNumber} checked out`);
      fetchBookings();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const runAction = async (type) => {
    if (!actionInput.trim()) {
      toast.error('Enter a booking ID or OTP');
      return;
    }
    setActing(true);
    try {
      if (type === 'in') {
        const { data } = await api.post('/bookings/check-in', { bookingId: actionInput });
        toast.success(`Checked in ${data.slotNumber}`);
      } else {
        const { data } = await api.post('/bookings/check-out', { bookingId: actionInput });
        toast.success(`Checked out ${data.slotNumber}`);
      }
      setActionModal(null);
      setActionInput('');
      fetchBookings();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setActing(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-extrabold text-slate-900">Bookings</h1>
        <div className="flex gap-2">
          <button onClick={() => setActionModal('in')} className="btn-primary !py-2">
            <LogIn className="h-4 w-4" /> Check-In
          </button>
          <button onClick={() => setActionModal('out')} className="btn-secondary !py-2">
            <LogOut className="h-4 w-4" /> Check-Out
          </button>
        </div>
      </div>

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
        <EmptyState title={`No ${tab.toLowerCase()} bookings`} description="Bookings will appear here." />
      ) : (
        <div className="space-y-4">
          {filtered.map((b) => (
            <div key={b._id} className="card p-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-mono text-sm font-bold text-slate-900">{b.bookingId}</p>
                    <StatusBadge status={b.status} />
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                    <MapPin className="h-3.5 w-3.5" /> {b.parking?.name}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <CalendarCheck className="h-3.5 w-3.5" /> {formatDateTime(b.startTime)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {b.durationHours} hr
                    </span>
                    <span>Slot: <strong className="text-slate-700">{b.slotNumber}</strong></span>
                    <span>Vehicle: <strong className="text-slate-700">{b.vehicle?.vehicleNumber}</strong></span>
                    <span>Amount: <strong className="text-brand-600">{formatINR(b.amount)}</strong></span>
                  </div>
                  <div className="mt-2 text-xs text-slate-500">
                    <p>Customer: <strong className="text-slate-700">{b.user?.name}</strong> ({b.user?.mobile})</p>
                    <p>Entry OTP: <span className="font-mono font-semibold text-slate-700">{b.entryOtp}</span></p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  {b.status === 'UPCOMING' && (
                    <button onClick={() => quickCheckIn(b)} className="btn-primary !py-2 text-xs">
                      <LogIn className="h-3.5 w-3.5" /> Check-In
                    </button>
                  )}
                  {b.status === 'OCCUPIED' && (
                    <button onClick={() => quickCheckOut(b)} className="btn-secondary !py-2 text-xs">
                      <LogOut className="h-3.5 w-3.5" /> Check-Out
                    </button>
                  )}
                  <button
                    onClick={() => navigate(`/booking/${b._id}`)}
                    className="btn-ghost !py-2 text-xs"
                  >
                    Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={!!actionModal}
        onClose={() => setActionModal(null)}
        title={actionModal === 'in' ? 'Check-In Booking' : 'Check-Out Booking'}
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Enter the <strong>booking ID</strong> or <strong>entry OTP</strong>.
          </p>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={actionInput}
              onChange={(e) => setActionInput(e.target.value)}
              placeholder="e.g. PS123456 or 483921"
              className="input pl-10 font-mono uppercase"
            />
          </div>
          <button
            onClick={() => runAction(actionModal)}
            disabled={acting}
            className={`w-full ${actionModal === 'in' ? 'btn-primary' : 'btn-secondary'}`}
          >
            {acting ? 'Processing...' : actionModal === 'in' ? 'Confirm Check-In' : 'Confirm Check-Out'}
          </button>
        </div>
      </Modal>
    </div>
  );
}