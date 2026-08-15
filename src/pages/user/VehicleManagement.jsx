import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Car, Bike, Zap, Plus, Pencil, Trash2 } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { PageLoader } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';

const typeIcons = { Car: Car, Bike: Bike, EV: Zap };
const types = ['Car', 'Bike', 'EV'];

const defaultForm = { vehicleType: 'Car', vehicleNumber: '', nickname: '' };

export default function VehicleManagement() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const { user } = useAuth();

  const accountMobile = user?.mobile?.slice(-10);

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/vehicles');
      setVehicles(data);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(defaultForm);
    setModalOpen(true);
  };

  const openEdit = (v) => {
    setEditing(v);
    setForm({ vehicleType: v.vehicleType, vehicleNumber: v.vehicleNumber, nickname: v.nickname });
    setModalOpen(true);
  };

  const save = async () => {
    if (!form.vehicleNumber) {
      toast.error('Vehicle number is required');
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/vehicles/${editing._id}`, form);
        toast.success('Vehicle updated');
      } else {
        await api.post('/vehicles', form);
        toast.success('Vehicle added');
      }
      setModalOpen(false);
      fetchVehicles();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (v) => {
    if (!window.confirm(`Remove vehicle ${v.vehicleNumber}?`)) return;
    try {
      await api.delete(`/vehicles/${v._id}`);
      toast.success('Vehicle removed');
      fetchVehicles();
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Vehicles</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Saved to your account {accountMobile ? `(+91 ${accountMobile})` : ''}
          </p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Vehicle
        </button>
      </div>

      {loading ? (
        <PageLoader />
      ) : vehicles.length === 0 ? (
        <EmptyState
          title="No vehicles added"
          description="Add your car, bike or EV to book parking faster."
          action={
            <button onClick={openAdd} className="btn-primary mt-2">
              Add Vehicle
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {vehicles.map((v) => {
            const Icon = typeIcons[v.vehicleType] || Car;
            return (
              <div key={v._id} className="card p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
                      <Icon className="h-6 w-6" />
                    </span>
                    <div>
                      <p className="font-bold text-slate-900">{v.vehicleNumber}</p>
                      <p className="text-xs text-slate-500">
                        {v.nickname || v.vehicleType}
                        <span className="mx-1">·</span>
                        {v.vehicleType}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(v)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-brand-600">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button onClick={() => remove(v)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="card p-4 text-sm text-slate-600">
        Vehicles are saved instantly to your account and will appear automatically when you book
        next time.
        <Link to="/search" className="ml-1 font-semibold text-brand-600 hover:underline">
          Find parking →
        </Link>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Vehicle' : 'Add Vehicle'}
      >
        <div className="space-y-4">
          <div>
            <label className="label">Vehicle type</label>
            <div className="grid grid-cols-3 gap-2">
              {types.map((t) => {
                const Icon = typeIcons[t];
                return (
                  <button
                    key={t}
                    onClick={() => setForm({ ...form, vehicleType: t })}
                    className={`flex flex-col items-center gap-1 rounded-xl px-3 py-3 text-sm font-semibold ring-1 ring-inset ${
                      form.vehicleType === t
                        ? 'bg-brand-600 text-white ring-brand-600'
                        : 'bg-white text-slate-600 ring-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    {t}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label className="label">Vehicle number</label>
            <input
              value={form.vehicleNumber}
              onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value.toUpperCase() })}
              placeholder="TS09AB1234"
              className="input uppercase"
            />
          </div>
          <div>
            <label className="label">Nickname (optional)</label>
            <input
              value={form.nickname}
              onChange={(e) => setForm({ ...form, nickname: e.target.value })}
              placeholder="My Car"
              className="input"
            />
          </div>
          <button onClick={save} disabled={saving} className="btn-primary w-full">
            {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Vehicle'}
          </button>
        </div>
      </Modal>
    </div>
  );
}