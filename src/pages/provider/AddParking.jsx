import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MapPin,
  Car,
  ShieldCheck,
  Zap,
  Clock,
  Building2,
  IndianRupee,
  Navigation,
  Phone,
} from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';

const FACILITIES = ['CCTV', 'Security', 'Covered', 'EV Charging', '24x7'];

const DEFAULT_CENTER = [17.3871, 78.4911];

const markerIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const ClickHandler = ({ onPick }) => {
  useMapEvents({
    click: (e) => onPick(e.latlng.lat, e.latlng.lng),
  });
  return null;
};

const emptyForm = {
  name: '',
  description: '',
  address: '',
  city: '',
  area: '',
  latitude: '',
  longitude: '',
  contactNumber: '',
  totalSlots: 20,
  pricePerHour: 50,
  openingTime: '06:00',
  closingTime: '23:00',
  facilities: ['CCTV', 'Security'],
  image: '',
};

export default function AddParking() {
  const navigate = useNavigate();
  const location = useLocation();
  const editing = location.state?.lot || null;
  const toast = useToast();

  const [form, setForm] = useState(
    editing
      ? {
          name: editing.name,
          description: editing.description,
          address: editing.address,
          city: editing.city,
          area: editing.area,
          latitude: String(editing.latitude),
          longitude: String(editing.longitude),
          contactNumber: editing.contactNumber,
          totalSlots: editing.totalSlots,
          pricePerHour: editing.pricePerHour,
          openingTime: editing.openingTime,
          closingTime: editing.closingTime,
          facilities: editing.facilities,
          image: editing.image,
        }
      : emptyForm
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const toggleFacility = (f) => {
    setForm({
      ...form,
      facilities: form.facilities.includes(f)
        ? form.facilities.filter((x) => x !== f)
        : [...form.facilities, f],
    });
  };

  const pickLocation = (lat, lng) => {
    setForm({ ...form, latitude: lat.toFixed(6), longitude: lng.toFixed(6) });
  };

  const useMyLocation = () => {
    navigator.geolocation?.getCurrentPosition(
      (pos) => pickLocation(pos.coords.latitude, pos.coords.longitude),
      () => toast.error('Could not get your location'),
      { timeout: 8000 }
    );
  };

  const mapPosition = form.latitude && form.longitude ? [Number(form.latitude), Number(form.longitude)] : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name || !form.address || !form.city || !form.latitude || !form.longitude || !form.totalSlots || !form.pricePerHour) {
      setError('Please fill all required fields including the map location.');
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/parking/${editing._id}`, form);
        toast.success('Parking updated');
      } else {
        await api.post('/parking', form);
        toast.success('Parking added with slots created automatically!');
      }
      navigate('/provider/parking');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">
        {editing ? 'Edit Parking' : 'Add Parking'}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card space-y-4 p-5">
          <h2 className="flex items-center gap-2 font-bold text-slate-900">
            <Building2 className="h-5 w-5 text-brand-600" /> Basic Details
          </h2>
          <div>
            <label className="label">Parking name *</label>
            <input value={form.name} onChange={set('name')} placeholder="e.g. City Metro Parking" className="input" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea value={form.description} onChange={set('description')} rows={3} placeholder="Describe your parking area" className="input" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Address *</label>
              <input value={form.address} onChange={set('address')} placeholder="Street, landmark" className="input" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">City *</label>
                <input value={form.city} onChange={set('city')} placeholder="Hyderabad" className="input" />
              </div>
              <div>
                <label className="label">Area</label>
                <input value={form.area} onChange={set('area')} placeholder="Madhapur" className="input" />
              </div>
            </div>
          </div>
          <div>
            <label className="label">Contact number</label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={form.contactNumber} onChange={set('contactNumber')} placeholder="040-XXXXXXXX" className="input pl-10" />
            </div>
          </div>
        </div>

        <div className="card space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-bold text-slate-900">
              <MapPin className="h-5 w-5 text-brand-600" /> Set Location
            </h2>
            <button type="button" onClick={useMyLocation} className="btn-secondary !py-2 text-xs">
              <Navigation className="h-3.5 w-3.5" /> Use my location
            </button>
          </div>
          <div className="h-64 overflow-hidden rounded-2xl">
            <MapContainer center={mapPosition || DEFAULT_CENTER} zoom={12} className="h-full w-full">
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <ClickHandler onPick={pickLocation} />
              {mapPosition && <Marker position={mapPosition} icon={markerIcon} />}
            </MapContainer>
          </div>
          <p className="text-xs text-slate-500">Click on the map to select the parking location.</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Latitude</label>
              <input value={form.latitude} onChange={set('latitude')} placeholder="17.4435" className="input font-mono" />
            </div>
            <div>
              <label className="label">Longitude</label>
              <input value={form.longitude} onChange={set('longitude')} placeholder="78.3772" className="input font-mono" />
            </div>
          </div>
        </div>

        <div className="card space-y-4 p-5">
          <h2 className="font-bold text-slate-900">Capacity & Pricing</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div>
              <label className="label">Total slots *</label>
              <input type="number" min={1} value={form.totalSlots} onChange={set('totalSlots')} className="input" />
            </div>
            <div>
              <label className="label">Price / hour (₹) *</label>
              <div className="relative">
                <IndianRupee className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input type="number" min={0} value={form.pricePerHour} onChange={set('pricePerHour')} className="input pl-8" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 col-span-2 sm:col-span-1">
              <div>
                <label className="label">Opens</label>
                <input type="time" value={form.openingTime} onChange={set('openingTime')} className="input" />
              </div>
              <div>
                <label className="label">Closes</label>
                <input type="time" value={form.closingTime} onChange={set('closingTime')} className="input" />
              </div>
            </div>
          </div>
          <p className="flex items-center gap-1 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500">
            <Car className="h-3.5 w-3.5" />
            Slots A01, A02, A03… are created automatically based on total slots.
          </p>
        </div>

        <div className="card space-y-4 p-5">
          <h2 className="flex items-center gap-2 font-bold text-slate-900">
            <ShieldCheck className="h-5 w-5 text-brand-600" /> Facilities
          </h2>
          <div className="flex flex-wrap gap-2">
            {FACILITIES.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => toggleFacility(f)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold ring-1 ring-inset ${
                  form.facilities.includes(f)
                    ? 'bg-brand-600 text-white ring-brand-600'
                    : 'bg-white text-slate-600 ring-slate-300 hover:bg-slate-50'
                }`}
              >
                {f === 'EV Charging' ? <Zap className="h-4 w-4" /> : f === '24x7' ? <Clock className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                {f}
              </button>
            ))}
          </div>
          <div>
            <label className="label">Parking image URL (optional)</label>
            <input value={form.image} onChange={set('image')} placeholder="https://..." className="input" />
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>
        )}

        <div className="flex gap-3">
          <button type="button" onClick={() => navigate('/provider/parking')} className="btn-secondary flex-1">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-primary flex-1 py-3">
            {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Parking'}
          </button>
        </div>
      </form>
    </div>
  );
}