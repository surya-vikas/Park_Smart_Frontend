import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Home, Search, CalendarCheck, User, LogOut, ParkingSquare, Wallet } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { formatINR } from '../../utils/format';

const navItems = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/bookings', label: 'Bookings', icon: CalendarCheck },
  { to: '/wallet', label: 'Wallet', icon: Wallet },
  { to: '/profile', label: 'Profile', icon: User },
];

const NavLinkBtn = ({ item, onNavigate }) => (
  <NavLink
    to={item.to}
    onClick={onNavigate}
    className={({ isActive }) =>
      `flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-semibold transition-colors ${
        isActive ? 'text-brand-600' : 'text-slate-400 hover:text-slate-600'
      }`
    }
  >
    <item.icon className="h-5 w-5" />
    {item.label}
  </NavLink>
);

export const UserLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <Link to="/home" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
              <ParkingSquare className="h-5 w-5" />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              Park<span className="text-brand-600">Smart</span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              to="/wallet"
              className="flex items-center gap-1.5 rounded-lg bg-brand-50 px-2.5 py-1.5 text-sm font-bold text-brand-700 hover:bg-brand-100"
              title="Wallet"
            >
              <Wallet className="h-4 w-4" />
              {formatINR(user?.wallet ?? 0)}
            </Link>
            <button
              onClick={handleLogout}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              title="Logout"
            >
              <LogOut className="h-5 w-5" />
            </button>
            <Link to="/profile" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                {(user?.name || 'U').charAt(0).toUpperCase()}
              </span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-24 pt-4 sm:pb-10">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-5xl items-center justify-around py-1.5">
          {navItems.map((item) => (
            <NavLinkBtn key={item.to} item={item} />
          ))}
        </div>
      </nav>
    </div>
  );
};