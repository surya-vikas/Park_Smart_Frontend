import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  SquareParking,
  CalendarCheck,
  CircleDollarSign,
  Users,
  KeyRound,
  LogIn,
  LogOut,
  ScanLine,
} from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { PageLoader } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import QrScannerModal from '../../components/QrScannerModal';
import { formatDateTime, formatINR } from '../../utils/format';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionModal, setActionModal] = useState(null);
  const [actionInput, setActionInput] = useState('');
  const [acting, setActing] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [scanning, setScanning] = useState(false);
  const toast = useToast();
  const { provider } = useAuth();

  const fetchData = async () => {
    try {
      const [statsRes, bookingsRes] = await Promise.all([
        api.get('/parking/stats'),
        api.get('/bookings/provider', { params: { status: 'UPCOMING' } }),
      ]);
      setStats(statsRes.data);
      setBookings(bookingsRes.data.slice(0, 5));
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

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
      fetchData();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setActing(false);
    }
  };

  const handleScan = async (bookingId) => {
    setScanning(true);
    try {
      const { data } = await api.post('/bookings/scan', { bookingId });
      toast.success(`${data.slotNumber} ${data.action} via QR`);
      setScanOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setScanning(false);
    }
  };

  if (loading) return <PageLoader />;

  const cards = [
    { label: 'Parking Areas', value: stats.parkingCount, icon: SquareParking, color: 'bg-brand-100 text-brand-600' },
    { label: 'Upcoming Bookings', value: stats.bookings.upcoming, icon: CalendarCheck, color: 'bg-amber-100 text-amber-600' },
    { label: 'Active (Occupied)', value: stats.bookings.occupied, icon: Users, color: 'bg-blue-100 text-blue-600' },
    { label: 'Revenue', value: formatINR(stats.totalRevenue), icon: CircleDollarSign, color: 'bg-emerald-100 text-emerald-600' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Hi, {provider?.name || 'Provider'}
          </h1>
          <p className="text-sm text-slate-500">Here's what's happening at your parking</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setScanOpen(true)} className="btn-primary">
            <ScanLine className="h-4 w-4" /> Scan QR
          </button>
          <button onClick={() => setActionModal('in')} className="btn-secondary">
            <LogIn className="h-4 w-4" /> Check-In
          </button>
          <button onClick={() => setActionModal('out')} className="btn-secondary">
            <LogOut className="h-4 w-4" /> Check-Out
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="card card-hover p-4">
            <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${c.color}`}>
              <c.icon className="h-5 w-5" />
            </span>
            <p className="mt-3 text-2xl font-extrabold text-slate-900">{c.value}</p>
            <p className="text-xs font-medium text-slate-500">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Slot Status</h2>
            <span className="text-xs text-slate-500">{stats.slots.total} total slots</span>
          </div>
          <div className="mt-4 space-y-3">
            {[
              { label: 'Available', value: stats.slots.available, color: 'bg-emerald-500' },
              { label: 'Booked', value: stats.slots.booked, color: 'bg-amber-500' },
              { label: 'Occupied', value: stats.slots.occupied, color: 'bg-blue-500' },
              { label: 'Maintenance', value: stats.slots.maintenance, color: 'bg-slate-400' },
            ].map((s) => (
              <div key={s.label}>
                <div className="flex justify-between text-xs font-medium text-slate-600">
                  <span>{s.label}</span>
                  <span>{s.value}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${s.color}`}
                    style={{ width: `${stats.slots.total ? (s.value / stats.slots.total) * 100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="font-bold text-slate-900">Booking Summary</h2>
          <div className="mt-4 space-y-3 text-sm">
            {[
              { label: 'Upcoming', value: stats.bookings.upcoming, color: 'text-amber-600' },
              { label: 'Occupied', value: stats.bookings.occupied, color: 'text-blue-600' },
              { label: 'Completed', value: stats.bookings.completed, color: 'text-emerald-600' },
              { label: 'Cancelled', value: stats.bookings.cancelled, color: 'text-red-600' },
            ].map((s) => (
              <div key={s.label} className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-600">{s.label}</span>
                <span className={`font-bold ${s.color}`}>{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between p-5 pb-3">
          <h2 className="font-bold text-slate-900">Upcoming Bookings</h2>
          <Link to="/provider/bookings" className="text-sm font-semibold text-brand-600 hover:underline">
            View all
          </Link>
        </div>
        {bookings.length === 0 ? (
          <div className="p-5">
            <EmptyState title="No upcoming bookings" description="New bookings will appear here." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-y border-slate-100 bg-slate-50 text-xs text-slate-500">
                  <th className="px-5 py-2.5 font-semibold">Booking</th>
                  <th className="px-5 py-2.5 font-semibold">User</th>
                  <th className="hidden px-5 py-2.5 font-semibold md:table-cell">Slot</th>
                  <th className="hidden px-5 py-2.5 font-semibold lg:table-cell">Time</th>
                  <th className="px-5 py-2.5 font-semibold">Amount</th>
                  <th className="px-5 py-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b._id} className="border-b border-slate-100 last:border-0">
                    <td className="px-5 py-3 font-mono text-xs font-semibold text-brand-700">{b.bookingId}</td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-slate-800">{b.user?.name}</p>
                      <p className="text-xs text-slate-400">{b.user?.mobile}</p>
                    </td>
                    <td className="hidden px-5 py-3 font-semibold md:table-cell">{b.slotNumber}</td>
                    <td className="hidden px-5 py-3 text-xs text-slate-500 lg:table-cell">{formatDateTime(b.startTime)}</td>
                    <td className="px-5 py-3 font-semibold">{formatINR(b.amount)}</td>
                    <td className="px-5 py-3"><StatusBadge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={!!actionModal}
        onClose={() => setActionModal(null)}
        title={actionModal === 'in' ? 'Check-In Booking' : 'Check-Out Booking'}
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Enter the <strong>booking ID</strong> or the <strong>entry OTP</strong> shown by the customer.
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

      <QrScannerModal
        open={scanOpen}
        onClose={() => setScanOpen(false)}
        onScan={handleScan}
        title="Scan Booking QR"
      />
    </div>
  );
}