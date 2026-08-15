import { useState } from 'react';
import { User as UserIcon, Mail, Phone, Lock, LogOut } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function Profile() {
  const { provider, logout, updateProvider } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({
    name: provider?.name || '',
    mobile: provider?.mobile || '',
    email: provider?.email || '',
    password: '',
  });
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async () => {
    if (!form.name || !form.email) {
      toast.error('Name and email are required');
      return;
    }
    if (form.password && form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.password) delete payload.password;
      const { data } = await api.put('/providers/me', payload);
      updateProvider(data);
      toast.success('Profile updated');
      setForm({ ...form, password: '' });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg space-y-5">
      <h1 className="text-2xl font-extrabold text-slate-900">Provider Profile</h1>

      <div className="card p-5">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-2xl font-bold text-white">
            {(provider?.name || 'P').charAt(0).toUpperCase()}
          </span>
          <div>
            <p className="text-lg font-bold text-slate-900">{provider?.name}</p>
            <p className="text-sm text-slate-500">{provider?.email}</p>
          </div>
        </div>
      </div>

      <div className="card space-y-4 p-5">
        <h2 className="font-bold text-slate-900">Account Details</h2>
        <div>
          <label className="label">Name</label>
          <div className="relative">
            <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={form.name} onChange={set('name')} className="input pl-10" />
          </div>
        </div>
        <div>
          <label className="label">Email</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input type="email" value={form.email} onChange={set('email')} className="input pl-10" />
          </div>
        </div>
        <div>
          <label className="label">Mobile</label>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={form.mobile} onChange={set('mobile')} maxLength={10} className="input pl-10" />
          </div>
        </div>
        <div>
          <label className="label">New password (leave blank to keep)</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input type="password" value={form.password} onChange={set('password')} className="input pl-10" />
          </div>
        </div>
        <button onClick={save} disabled={saving} className="btn-primary w-full">
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <button onClick={logout} className="btn-danger w-full">
        <LogOut className="h-4 w-4" /> Logout
      </button>
    </div>
  );
}