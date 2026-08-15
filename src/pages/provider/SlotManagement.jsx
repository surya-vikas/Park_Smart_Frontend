import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Wrench, CheckCircle2 } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { PageLoader } from '../../components/ui/Spinner';

const statusColors = {
  AVAILABLE: 'border-emerald-300 bg-emerald-50',
  BOOKED: 'border-amber-300 bg-amber-50',
  OCCUPIED: 'border-blue-300 bg-blue-50',
  MAINTENANCE: 'border-slate-300 bg-slate-100',
};

export default function SlotManagement() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [lot, setLot] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [acting, setActing] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [lotRes, slotRes] = await Promise.all([
        api.get(`/parking/${id}`),
        api.get(`/slots/parking/${id}`),
      ]);
      setLot(lotRes.data);
      setSlots(slotRes.data);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const action = async (slot, status) => {
    setActing(slot._id);
    try {
      await api.post('/slots/status', { slotId: slot._id, status });
      toast.success(`${slot.slotNumber} is now ${status.toLowerCase()}`);
      fetchData();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setActing(null);
    }
  };

  const counts = slots.reduce((acc, s) => {
    acc[s.status] = (acc[s.status] || 0) + 1;
    return acc;
  }, {});
  counts.ALL = slots.length;

  const filtered = filter === 'ALL' ? slots : slots.filter((s) => s.status === filter);

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-5">
      <button onClick={() => navigate('/provider/parking')} className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-brand-600">
        <ChevronLeft className="h-4 w-4" /> My Parking
      </button>

      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Slot Management</h1>
          <p className="text-sm text-slate-500">
            {lot?.name} · {slots.length} slots
          </p>
        </div>
        <span className="badge bg-emerald-100 text-emerald-700 self-start">
          {counts.AVAILABLE || 0} available
        </span>
      </div>

      <div className="flex gap-1 overflow-x-auto rounded-xl bg-slate-200 p-1 scrollbar-hide">
        {['ALL', 'AVAILABLE', 'BOOKED', 'OCCUPIED', 'MAINTENANCE'].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`shrink-0 flex-1 rounded-lg px-3 py-2 text-xs font-semibold ${
              filter === s ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
            }`}
          >
            {s === 'ALL' ? `All (${counts.ALL})` : `${s} (${counts[s] || 0})`}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
        {filtered.map((slot) => (
          <div key={slot._id} className={`rounded-2xl border-2 p-3 ${statusColors[slot.status]}`}>
            <div className="flex items-center justify-between">
              <span className="font-mono text-sm font-bold text-slate-900">{slot.slotNumber}</span>
              <StatusBadge status={slot.status} />
            </div>
            <div className="mt-3 space-y-1.5">
              {slot.status === 'AVAILABLE' && (
                <button
                  onClick={() => action(slot, 'MAINTENANCE')}
                  disabled={acting === slot._id}
                  className="btn-ghost w-full !rounded-lg !py-1.5 text-xs"
                >
                  <Wrench className="h-3 w-3" /> Maintenance
                </button>
              )}
              {slot.status === 'MAINTENANCE' && (
                <button
                  onClick={() => action(slot, 'AVAILABLE')}
                  disabled={acting === slot._id}
                  className="btn-ghost w-full !rounded-lg !py-1.5 text-xs text-emerald-700"
                >
                  <CheckCircle2 className="h-3 w-3" /> Make Available
                </button>
              )}
              {(slot.status === 'BOOKED' || slot.status === 'OCCUPIED') && (
                <p className="text-center text-[10px] font-medium text-slate-500">
                  {slot.status === 'BOOKED' ? 'Reserved' : 'In use'} — booked slots cannot be changed
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="card p-4 text-xs text-slate-500">
        <p className="font-semibold text-slate-700">How it works</p>
        <p className="mt-1">
          Bookings reserve slots automatically. You can mark free slots as <strong>maintenance</strong> and make maintenance slots <strong>available</strong> again. Actively booked or occupied slots cannot be changed manually.
        </p>
      </div>
    </div>
  );
}