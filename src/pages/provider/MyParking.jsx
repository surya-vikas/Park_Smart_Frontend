import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Star, Plus, Pencil, Trash2, LayoutGrid } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { PageLoader } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';

export default function MyParking() {
  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();
  const navigate = useNavigate();

  const fetchLots = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/parking/my');
      setLots(data);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLots();
  }, []);

  const remove = async (lot) => {
    if (!window.confirm(`Delete "${lot.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/parking/${lot._id}`);
      toast.success('Parking deleted');
      fetchLots();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const toggleActive = async (lot) => {
    try {
      await api.put(`/parking/${lot._id}`, { active: !lot.active });
      toast.success(lot.active ? 'Parking paused' : 'Parking activated');
      fetchLots();
    } catch (error) {
      toast.error(error.message);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-900">My Parking</h1>
        <Link to="/provider/add-parking" className="btn-primary">
          <Plus className="h-4 w-4" /> Add Parking
        </Link>
      </div>

      {lots.length === 0 ? (
        <EmptyState
          title="No parking areas yet"
          description="Add your first parking area to start receiving bookings."
          action={
            <Link to="/provider/add-parking" className="btn-primary mt-2">
              Add Parking
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {lots.map((lot) => (
            <div key={lot._id} className="card overflow-hidden">
              <div className="relative h-40">
                {lot.image ? (
                  <img src={lot.image} alt={lot.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-500 to-brand-700 text-white">
                    <LayoutGrid className="h-10 w-10" />
                  </div>
                )}
                <span
                  className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-bold ${
                    lot.active ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-white'
                  }`}
                >
                  {lot.active ? 'Active' : 'Paused'}
                </span>
                <span className="absolute right-3 top-3 rounded-full bg-slate-900/80 px-2 py-1 text-xs font-semibold text-white">
                  ₹{lot.pricePerHour}/hr
                </span>
              </div>

              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-900">{lot.name}</h3>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5" /> {lot.area || lot.city}, {lot.city}
                    </p>
                  </div>
                  <span className="flex items-center gap-1 text-sm font-semibold text-slate-600">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    {lot.rating || 'New'}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-xl bg-emerald-50 py-2">
                    <p className="font-bold text-emerald-700">{lot.availableSlots}</p>
                    <p className="text-emerald-600">Free</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 py-2">
                    <p className="font-bold text-slate-700">{lot.totalSlots}</p>
                    <p className="text-slate-500">Total</p>
                  </div>
                  <div className="rounded-xl bg-amber-50 py-2">
                    <p className="font-bold text-amber-600">{lot.ratingCount}</p>
                    <p className="text-amber-600">Reviews</p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Link to={`/provider/parking/${lot._id}/slots`} className="btn-primary">
                    <LayoutGrid className="h-4 w-4" /> Slots
                  </Link>
                  <button
                    onClick={() => navigate('/provider/add-parking', { state: { lot } })}
                    className="btn-secondary"
                  >
                    <Pencil className="h-4 w-4" /> Edit
                  </button>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button onClick={() => toggleActive(lot)} className="btn-ghost !py-2 text-xs">
                    {lot.active ? 'Pause' : 'Activate'}
                  </button>
                  <button onClick={() => remove(lot)} className="btn-ghost !py-2 text-xs text-red-600">
                    <Trash2 className="h-4 w-4" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}