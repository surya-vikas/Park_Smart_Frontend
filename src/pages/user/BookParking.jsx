import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Car,
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
} from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { useRealtime } from '../../context/RealtimeContext';
import { useAuth } from '../../context/AuthContext';
import { SlotGrid } from '../../components/SlotGrid';
import { OtpInput } from '../../components/OtpInput';
import { Modal } from '../../components/ui/Modal';
import { WalletCheckoutModal } from '../../components/WalletCheckoutModal';
import { PageLoader } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatINR } from '../../utils/format';

const durations = [
  { label: '30 min', mins: 30 },
  { label: '1 hour', mins: 60 },
  { label: '2 hours', mins: 120 },
  { label: '3 hours', mins: 180 },
];

const vehicleIcons = { Car: Car, Bike: Car, EV: Car };

const roundUpToMinute = (d) => {
  const t = new Date(d);
  t.setSeconds(0, 0);
  return t;
};

const toLocalInputValue = (d) => {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

export default function BookParking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user, updateUser } = useAuth();

  const [lot, setLot] = useState(null);
  const [slots, setSlots] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  const [vehicleId, setVehicleId] = useState('');
  const [slotId, setSlotId] = useState('');
  const [duration, setDuration] = useState(120);
  const [customMins, setCustomMins] = useState('');
  const [startTime, setStartTime] = useState(() =>
    toLocalInputValue(roundUpToMinute(new Date(Date.now() + 30 * 60000)))
  );

  const [preview, setPreview] = useState(null);
  const [previewing, setPreviewing] = useState(false);
  const [payStep, setPayStep] = useState(false);
  const [walletBalance, setWalletBalance] = useState(user?.wallet ?? 0);
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState('');
  const [confirming, setConfirming] = useState(false);

  const selectedVehicle = vehicles.find((v) => v._id === vehicleId);
  const selectedSlot = slots.find((s) => s._id === slotId);
  const effectiveDuration = duration === 'custom' ? Number(customMins) : duration;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [lotRes, vehRes] = await Promise.all([
          api.get(`/parking/${id}`),
          api.get('/vehicles'),
        ]);
        setLot(lotRes.data);
        setVehicles(vehRes.data);
      } catch (error) {
        toast.error(error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  useEffect(() => {
    if (!lot) return;
    const loadSlots = async () => {
      try {
        const { data } = await api.get(`/slots/public/${lot._id}`);
        setSlots(data);
      } catch (error) {
        toast.error('Could not load slots');
      }
    };
    loadSlots();
  }, [lot]);

  const { subscribe } = useRealtime();
  useEffect(() => {
    if (!lot) return;
    const unsubscribe = subscribe(lot._id, () => {
      api.get(`/slots/public/${lot._id}`).then(({ data }) => setSlots(data)).catch(() => {});
      api.get(`/parking/${lot._id}`).then(({ data }) => setLot(data)).catch(() => {});
    });
    return unsubscribe;
  }, [lot, subscribe]);

  const getPreview = async () => {
    if (!vehicleId) {
      toast.error('Select a vehicle');
      return;
    }
    if (!slotId) {
      toast.error('Select a slot');
      return;
    }
    if (!effectiveDuration || effectiveDuration < 30) {
      toast.error('Select a valid duration');
      return;
    }
    setPreviewing(true);
    try {
      const { data } = await api.post('/bookings/preview', {
        parkingId: id,
        slotId,
        vehicleId,
        startTime,
        durationMinutes: effectiveDuration,
      });
      setPreview(data);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setPreviewing(false);
    }
  };

  const confirmBooking = async () => {
    if (otp.length !== 6) {
      toast.error('Enter the 6-digit OTP');
      return;
    }
    setConfirming(true);
    try {
      const { data } = await api.post('/bookings/confirm', {
        parkingId: id,
        slotId,
        vehicleId,
        startTime,
        durationMinutes: effectiveDuration,
        otp,
      });
      toast.success('Booking confirmed!');
      const newBalance = Math.max(0, walletBalance - preview.amount);
      updateUser({ ...user, wallet: newBalance });
      navigate(`/booking-confirmation/${data._id}`, { replace: true });
    } catch (error) {
      toast.error(error.message);
      setOtpStep(false);
    } finally {
      setConfirming(false);
    }
  };

  const openPayment = async () => {
    try {
      const { data } = await api.get('/wallet/me');
      setWalletBalance(data.balance);
      updateUser({ ...user, wallet: data.balance });
    } catch {
      // keep cached balance
    }
    setPayStep(true);
  };

  if (loading) return <PageLoader label="Preparing booking..." />;
  if (!lot) return <EmptyState title="Parking not found" />;

  return (
    <div className="space-y-5">
      <button
        onClick={() => navigate(`/parking/${id}`)}
        className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-brand-600"
      >
        <ChevronLeft className="h-4 w-4" /> {lot.name}
      </button>

      {/* Vehicle */}
      <div className="card p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-slate-900">1. Select Vehicle</h2>
          <button
            onClick={() => navigate('/vehicles')}
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline"
          >
            <Plus className="h-4 w-4" /> Add vehicle
          </button>
        </div>
        {vehicles.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No vehicles added"
              description="Add a vehicle before booking a parking slot."
              action={
                <button onClick={() => navigate('/vehicles')} className="btn-primary mt-2">
                  Add Vehicle
                </button>
              }
            />
          </div>
        ) : (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {vehicles.map((v) => {
              const Icon = vehicleIcons[v.vehicleType] || Car;
              return (
                <button
                  key={v._id}
                  onClick={() => setVehicleId(v._id)}
                  className={`flex items-center gap-3 rounded-xl p-3 text-left ring-1 ring-inset transition-colors ${
                    vehicleId === v._id
                      ? 'bg-brand-50 ring-brand-500'
                      : 'bg-white ring-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${vehicleId === v._id ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-bold text-slate-900">{v.vehicleNumber}</span>
                    <span className="block text-xs text-slate-500">
                      {v.nickname || v.vehicleType}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Slot */}
      <div className="card p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-slate-900">2. Select Slot</h2>
          <span className="badge bg-emerald-100 text-emerald-700">
            {lot.availableSlots} free of {lot.totalSlots}
          </span>
        </div>
        {slotId && selectedSlot && (
          <p className="mt-1 text-sm text-brand-600">
            Selected: <strong>{selectedSlot.slotNumber}</strong>
          </p>
        )}
        <div className="mt-4">
          <SlotGrid slots={slots} selectedSlotId={slotId} onSelect={(s) => setSlotId(s._id)} />
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] text-slate-500">
          <span className="badge bg-emerald-100 text-emerald-700">Free</span>
          <span className="badge bg-amber-100 text-amber-700">Booked</span>
          <span className="badge bg-blue-100 text-blue-700">Occupied</span>
          <span className="badge bg-slate-200 text-slate-600">Maintenance</span>
        </div>
      </div>

      {/* Duration */}
      <div className="card p-5">
        <h2 className="font-bold text-slate-900">3. Select Duration</h2>
        <div className="mt-3">
          <label className="label">Start time</label>
          <input
            type="datetime-local"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="input"
            min={toLocalInputValue(roundUpToMinute(new Date(Date.now() + 30 * 60000)))}
          />
        </div>
        <label className="label mt-4">Duration</label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {durations.map((d) => (
            <button
              key={d.mins}
              onClick={() => setDuration(d.mins)}
              className={`rounded-xl px-3 py-2.5 text-sm font-semibold ring-1 ring-inset ${
                duration === d.mins
                  ? 'bg-brand-600 text-white ring-brand-600'
                  : 'bg-white text-slate-600 ring-slate-300 hover:bg-slate-50'
              }`}
            >
              {d.label}
            </button>
          ))}
          <button
            onClick={() => setDuration('custom')}
            className={`rounded-xl px-3 py-2.5 text-sm font-semibold ring-1 ring-inset ${
              duration === 'custom'
                ? 'bg-brand-600 text-white ring-brand-600'
                : 'bg-white text-slate-600 ring-slate-300 hover:bg-slate-50'
            }`}
          >
            Custom
          </button>
        </div>
        {duration === 'custom' && (
          <div className="mt-3">
            <label className="label">Custom duration (minutes)</label>
            <input
              type="number"
              min={30}
              step={15}
              value={customMins}
              onChange={(e) => setCustomMins(e.target.value)}
              placeholder="e.g. 90"
              className="input"
            />
          </div>
        )}
        <p className="mt-3 flex items-center gap-1 text-sm text-slate-500">
          <Clock className="h-4 w-4" />
          {formatINR(lot.pricePerHour)}/hr × {effectiveDuration || 0} min ={' '}
          <strong className="text-slate-800">
            {formatINR((lot.pricePerHour * (effectiveDuration || 0)) / 60)}
          </strong>
        </p>
      </div>

      {/* Summary */}
      <div className="card p-5">
        <h2 className="font-bold text-slate-900">4. Booking Summary</h2>
        <div className="mt-3 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Parking</span>
            <span className="font-semibold text-slate-800">{lot.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Slot</span>
            <span className="font-semibold text-slate-800">{selectedSlot?.slotNumber || '—'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Vehicle</span>
            <span className="font-semibold text-slate-800">{selectedVehicle?.vehicleNumber || '—'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Duration</span>
            <span className="font-semibold text-slate-800">{effectiveDuration} min</span>
          </div>
          <div className="flex justify-between border-t border-slate-100 pt-2">
            <span className="font-semibold text-slate-700">Estimated Price</span>
            <span className="font-bold text-brand-600">
              {formatINR((lot.pricePerHour * (effectiveDuration || 0)) / 60)}
            </span>
          </div>
        </div>
        <button onClick={getPreview} disabled={previewing} className="btn-primary mt-4 w-full py-3">
          {previewing ? 'Checking availability...' : 'Continue to OTP'} <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <Modal open={!!preview && !otpStep} onClose={() => setPreview(null)} title="Booking Summary">
        {preview && (
          <div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Parking</span>
                <span className="font-semibold">{preview.parking.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Slot</span>
                <span className="font-semibold">{preview.slot.slotNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Vehicle</span>
                <span className="font-semibold">{preview.vehicle.vehicleNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Duration</span>
                <span className="font-semibold">{preview.durationMinutes} min</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Start</span>
                <span className="font-semibold">{new Date(preview.startTime).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-2">
                <span className="font-bold">Price</span>
                <span className="font-bold text-brand-600">{formatINR(preview.amount)}</span>
              </div>
            </div>
            <button onClick={openPayment} className="btn-primary mt-5 w-full py-3">
              Confirm Booking
            </button>
          </div>
        )}
      </Modal>

      {payStep && preview && (
        <WalletCheckoutModal
          amount={preview.amount}
          balance={walletBalance}
          onPay={() => {
            setPayStep(false);
            setOtpStep(true);
          }}
          onAddMoney={() => navigate('/wallet')}
          onClose={() => setPayStep(false)}
        />
      )}

      <Modal open={otpStep} onClose={() => setOtpStep(false)} title="Enter OTP">
        <p className="mb-4 text-center text-sm text-slate-500">
          Enter the 6-digit OTP to confirm your booking
        </p>
        <OtpInput value={otp} onChange={setOtp} disabled={confirming} />
        <button onClick={confirmBooking} disabled={confirming} className="btn-primary mt-5 w-full py-3">
          {confirming ? 'Confirming...' : 'Verify & Confirm'}
        </button>
      </Modal>
    </div>
  );
}