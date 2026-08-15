import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Phone,
  Car,
  CalendarCheck,
  LogOut,
  ChevronRight,
  Star,
} from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { RatingStars } from '../../components/ui/RatingStars';
import { EmptyState } from '../../components/ui/EmptyState';

export default function Profile() {
  const { user, logout, updateUser } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    api.get('/reviews/my')
      .then(({ data }) => setReviews(data))
      .catch(() => {});
  }, []);

  const saveName = async () => {
    if (!name.trim()) {
      toast.error('Name cannot be empty');
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.put('/users/me', { name: name.trim() });
      updateUser(data);
      toast.success('Profile updated');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg space-y-5">
      <h1 className="text-2xl font-extrabold text-slate-900">Profile</h1>

      <div className="card p-5">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-600 text-2xl font-bold text-white">
            {(user?.name || 'U').charAt(0).toUpperCase()}
          </span>
          <div>
            <p className="text-lg font-bold text-slate-900">{user?.name}</p>
            <p className="flex items-center gap-1 text-sm text-slate-500">
              <Phone className="h-3.5 w-3.5" /> +91 {user?.mobile}
            </p>
          </div>
        </div>
        <div className="mt-4">
          <label className="label">Display name</label>
          <div className="flex gap-2">
            <input value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="Your name" />
            <button onClick={saveName} disabled={saving} className="btn-primary shrink-0">
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <Link to="/vehicles" className="flex items-center gap-3 border-b border-slate-100 p-4 hover:bg-slate-50">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
            <Car className="h-5 w-5" />
          </span>
          <span className="flex-1">
            <p className="font-semibold text-slate-900">My Vehicles</p>
            <p className="text-xs text-slate-500">Add, edit or remove vehicles</p>
          </span>
          <ChevronRight className="h-5 w-5 text-slate-300" />
        </Link>
        <Link to="/bookings" className="flex items-center gap-3 p-4 hover:bg-slate-50">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
            <CalendarCheck className="h-5 w-5" />
          </span>
          <span className="flex-1">
            <p className="font-semibold text-slate-900">My Bookings</p>
            <p className="text-xs text-slate-500">Upcoming, active, completed</p>
          </span>
          <ChevronRight className="h-5 w-5 text-slate-300" />
        </Link>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-bold text-slate-900">
            <Star className="h-5 w-5 text-amber-400" /> My Reviews
          </h2>
        </div>
        <div className="mt-4 space-y-4">
          {reviews.length === 0 ? (
            <EmptyState
              title="No reviews yet"
              description="Review a parking after completing your booking."
            />
          ) : (
            reviews.map((r) => (
              <div key={r._id} className="border-b border-slate-100 pb-4 last:border-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-800">{r.parking?.name}</p>
                  <RatingStars rating={r.rating} size={14} />
                </div>
                {r.comment && <p className="mt-1 text-sm text-slate-600">{r.comment}</p>}
              </div>
            ))
          )}
        </div>
      </div>

      <button onClick={logout} className="btn-danger w-full">
        <LogOut className="h-4 w-4" /> Logout
      </button>

      <div className="card p-4 text-center text-xs text-slate-400">
        ParkSmart · Find Parking Before You Reach
      </div>
    </div>
  );
}