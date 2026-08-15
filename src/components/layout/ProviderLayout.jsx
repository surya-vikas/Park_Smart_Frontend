import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  SquareParking,
  CalendarCheck,
  User,
  LogOut,
  Plus,
  ParkingSquare,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { formatINR } from '../../utils/format';

const sidebarItems = [
  { to: '/provider/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/provider/parking', label: 'My Parking', icon: SquareParking },
  { to: '/provider/bookings', label: 'Bookings', icon: CalendarCheck },
  { to: '/provider/wallet', label: 'Wallet', icon: Wallet },
  { to: '/provider/profile', label: 'Profile', icon: User },
];

const mobileItems = [
  { to: '/provider/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/provider/parking', label: 'Parking', icon: SquareParking },
  { to: '/provider/bookings', label: 'Bookings', icon: CalendarCheck },
  { to: '/provider/wallet', label: 'Wallet', icon: Wallet },
  { to: '/provider/profile', label: 'Profile', icon: User },
];

export const ProviderLayout = () => {
  const { provider, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const NavItem = ({ item }) => (
    <NavLink
      to={item.to}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
          isActive
            ? 'bg-brand-600 text-white'
            : 'text-slate-600 hover:bg-slate-100'
        }`
      }
    >
      <item.icon className="h-5 w-5" />
      {item.label}
    </NavLink>
  );

  return (
    <div className="min-h-screen lg:flex">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-slate-200 bg-white px-4 py-6 lg:flex">
        <Link to="/provider/dashboard" className="mb-8 flex items-center gap-2 px-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
            <ParkingSquare className="h-5 w-5" />
          </span>
          <span className="text-xl font-extrabold tracking-tight text-slate-900">
            Park<span className="text-brand-600">Smart</span>
          </span>
        </Link>

        <nav className="flex flex-col gap-1">
          {sidebarItems.map((item) => (
            <NavItem key={item.to} item={item} />
          ))}
        </nav>

        <div className="mt-auto">
          <Link to="/provider/add-parking" className="btn-primary w-full">
            <Plus className="h-4 w-4" /> Add Parking
          </Link>
          <div className="mt-4 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
              {(provider?.name || 'P').charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-800">{provider?.name}</p>
              <p className="truncate text-xs text-slate-500">{provider?.email}</p>
            </div>
            <Link
              to="/provider/wallet"
              title="Wallet"
              className="rounded-lg bg-emerald-100 px-2 py-1 text-xs font-bold text-emerald-700 hover:bg-emerald-200"
            >
              {formatINR(provider?.wallet ?? 0)}
            </Link>
            <button onClick={handleLogout} className="text-slate-400 hover:text-red-600" title="Logout">
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 lg:ml-64">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur lg:hidden">
          <div className="flex h-14 items-center justify-between px-4">
            <Link to="/provider/dashboard" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
                <ParkingSquare className="h-4 w-4" />
              </span>
              <span className="font-extrabold tracking-tight text-slate-900">
                Park<span className="text-brand-600">Smart</span>
              </span>
            </Link>
            <div className="flex items-center gap-2">
              <Link to="/provider/add-parking" className="btn-primary !px-3 !py-2">
                <Plus className="h-4 w-4" />
              </Link>
              <button onClick={handleLogout} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </header>

        <main className="px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-8">
          <Outlet />
        </main>

        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur lg:hidden">
          <div className="flex items-center justify-around py-1.5">
            {mobileItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-semibold ${
                    isActive ? 'text-brand-600' : 'text-slate-400 hover:text-slate-600'
                  }`
                }
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
};