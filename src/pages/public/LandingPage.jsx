import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  ParkingSquare,
  MapPin,
  Search,
  CalendarCheck,
  ShieldCheck,
  ArrowRight,
  Star,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/client';

const features = [
  {
    icon: Search,
    title: 'Find Parking Instantly',
    desc: 'Search by area, location or parking name and see live availability before you leave.',
  },
  {
    icon: MapPin,
    title: 'Map & Navigate',
    desc: 'See parking spots on an interactive map and open navigation right from the app.',
  },
  {
    icon: CalendarCheck,
    title: 'Book in Advance',
    desc: 'Reserve your slot, get a booking OTP and QR code. Skip the hunt when you arrive.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure & Simple',
    desc: 'OTP-based login, verified parking and clear pricing. No hidden charges.',
  },
];

const stats = [
  { value: '150+', label: 'Parking lots' },
  { value: '4,100+', label: 'Slots' },
  { value: '1,900+', label: 'Reviews' },
  { value: '24/7', label: 'Support' },
];

export default function LandingPage() {
  const { user, provider } = useAuth();
  const [featured, setFeatured] = useState(null);
  useEffect(() => {
    api
      .get('/parking/search?sort=rating&slotsAvailable=true')
      .then((res) => setFeatured(res.data?.[0] || null))
      .catch(() => setFeatured(null));
  }, []);
  if (user) return <Navigate to="/home" replace />;
  if (provider) return <Navigate to="/provider/dashboard" replace />;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-slate-200/60 bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-md shadow-brand-500/30">
              <ParkingSquare className="h-5 w-5" />
            </span>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              Park<span className="bg-gradient-to-r from-brand-600 to-brand-500 bg-clip-text text-transparent">Smart</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/provider/login" className="btn-ghost hidden sm:inline-flex">
              For Providers
            </Link>
            <Link to="/login" className="btn-primary">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-50 via-slate-50 to-slate-100" />
        <div className="pointer-events-none absolute -left-24 -top-24 -z-10 h-72 w-72 rounded-full bg-brand-300/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 top-24 -z-10 h-72 w-72 rounded-full bg-emerald-300/20 blur-3xl" />

        <div className="mx-auto flex max-w-6xl flex-col items-center gap-10 px-4 py-16 sm:py-24 lg:flex-row lg:justify-between">
          <div className="max-w-xl text-center lg:text-left">
            <span className="badge bg-white text-brand-700 shadow-sm ring-1 ring-brand-100">
              <Sparkles className="h-3.5 w-3.5" /> Find Parking Before You Reach
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Never circle the{' '}
              <span className="bg-gradient-to-r from-brand-600 to-brand-400 bg-clip-text text-transparent">
                block
              </span>{' '}
              again
            </h1>
            <p className="mt-4 text-lg text-slate-600">
              ParkSmart helps you find nearby parking, check live availability and prices, and book
              your slot before you arrive.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <Link to="/login" className="btn-primary px-6 py-3 text-base">
                Book Parking Now <ArrowRight className="h-5 w-5" />
              </Link>
              <Link to="/provider/register" className="btn-secondary px-6 py-3 text-base">
                Become a Provider
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="text-center lg:text-left">
                  <p className="text-2xl font-extrabold text-slate-900">{s.value}</p>
                  <p className="text-xs font-medium text-slate-500">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="w-full max-w-sm">
            {featured ? (
              <div className="card-hover card overflow-hidden">
                <div className="relative h-44">
                  {featured.image ? (
                    <img src={featured.image} alt={featured.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-500 to-brand-700 text-white">
                      <ParkingSquare className="h-12 w-12" />
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-900/70 to-transparent" />
                  <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-white/95 px-2 py-1 text-xs font-semibold text-slate-800 shadow">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {featured.rating?.toFixed(1)}
                  </div>
                  <div className="absolute bottom-3 right-3 rounded-full bg-emerald-500/95 px-2 py-1 text-xs font-bold text-white shadow">
                    {featured.availableSlots} free
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-slate-900">{featured.name}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                        <MapPin className="h-3.5 w-3.5" />
                        {featured.area}, {featured.city}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-extrabold text-brand-600">₹{featured.pricePerHour}</p>
                      <p className="text-xs text-slate-500">/ hour</p>
                    </div>
                  </div>
                  <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">Top rated</span> parking in your
                    city — check live availability and book instantly.
                  </div>
                  <Link to="/login" className="btn-primary mt-4 w-full !py-3">
                    Book This Parking <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="card p-6 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
                  <MapPin className="h-6 w-6" />
                </span>
                <p className="mt-3 font-semibold text-slate-900">Live availability, your city</p>
                <p className="mt-1 text-sm text-slate-500">Real-time slot status</p>
                <Link to="/login" className="btn-primary mt-4 w-full">
                  Find Parking <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-center text-2xl font-bold text-slate-900">How it works</h2>
        <p className="mt-2 text-center text-sm text-slate-500">
          Book parking in three simple steps
        </p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="card-hover card p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-100 to-brand-200 text-brand-700">
                <f.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-bold text-slate-900">{f.title}</h3>
              <p className="mt-1.5 text-sm text-slate-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} ParkSmart. Find Parking Before You Reach.</p>
          <div className="flex gap-4">
            <Link to="/login" className="hover:text-brand-600">User Login</Link>
            <Link to="/provider/login" className="hover:text-brand-600">Provider Login</Link>
            <Link to="/provider/register" className="hover:text-brand-600">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}