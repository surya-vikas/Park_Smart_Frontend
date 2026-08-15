import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { PageLoader } from './components/ui/Spinner';

import LandingPage from './pages/public/LandingPage';
import UserLogin from './pages/public/UserLogin';
import ProviderLogin from './pages/public/ProviderLogin';
import ProviderRegister from './pages/public/ProviderRegister';

import { UserLayout } from './components/layout/UserLayout';
import Home from './pages/user/Home';
import SearchParking from './pages/user/SearchParking';
import ParkingDetails from './pages/user/ParkingDetails';
import VehicleManagement from './pages/user/VehicleManagement';
import BookParking from './pages/user/BookParking';
import BookingConfirmation from './pages/user/BookingConfirmation';
import MyBookings from './pages/user/MyBookings';
import BookingDetails from './pages/user/BookingDetails';
import Profile from './pages/user/Profile';
import Wallet from './pages/user/Wallet';

import { ProviderLayout } from './components/layout/ProviderLayout';
import Dashboard from './pages/provider/Dashboard';
import AddParking from './pages/provider/AddParking';
import MyParking from './pages/provider/MyParking';
import SlotManagement from './pages/provider/SlotManagement';
import Bookings from './pages/provider/Bookings';
import ProviderProfile from './pages/provider/Profile';
import ProviderWallet from './pages/provider/Wallet';

import NotFound from './pages/NotFound';

const ProtectedUser = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

const ProtectedProvider = ({ children }) => {
  const { provider, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!provider) return <Navigate to="/provider/login" replace />;
  return children;
};

const ProtectedAny = ({ children }) => {
  const { user, provider, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user && !provider) return <Navigate to="/login" replace />;
  return children;
};

const UserRoute = ({ children }) => (
  <ProtectedUser>
    <UserLayout>{children}</UserLayout>
  </ProtectedUser>
);

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<UserLogin />} />
      <Route path="/provider/login" element={<ProviderLogin />} />
      <Route path="/provider/register" element={<ProviderRegister />} />

      <Route path="/home" element={<UserRoute />}>
        <Route index element={<Home />} />
      </Route>
      <Route path="/search" element={<UserRoute />}>
        <Route index element={<SearchParking />} />
      </Route>
      <Route path="/parking/:id" element={<UserRoute />}>
        <Route index element={<ParkingDetails />} />
      </Route>
      <Route path="/parking/:id/book" element={<UserRoute />}>
        <Route index element={<BookParking />} />
      </Route>
      <Route path="/vehicles" element={<UserRoute />}>
        <Route index element={<VehicleManagement />} />
      </Route>
      <Route path="/bookings" element={<UserRoute />}>
        <Route index element={<MyBookings />} />
      </Route>
      <Route path="/bookings/:id" element={<UserRoute />}>
        <Route index element={<BookingDetails />} />
      </Route>
      <Route path="/booking-confirmation/:id" element={<UserRoute />}>
        <Route index element={<BookingConfirmation />} />
      </Route>
      <Route path="/profile" element={<UserRoute />}>
        <Route index element={<Profile />} />
      </Route>
      <Route path="/wallet" element={<UserRoute />}>
        <Route index element={<Wallet />} />
      </Route>

      <Route path="/booking/:id" element={<ProtectedAny><BookingDetails /></ProtectedAny>} />

      <Route
        path="/provider"
        element={
          <ProtectedProvider>
            <ProviderLayout />
          </ProtectedProvider>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="add-parking" element={<AddParking />} />
        <Route path="parking" element={<MyParking />} />
        <Route path="parking/:id/slots" element={<SlotManagement />} />
        <Route path="bookings" element={<Bookings />} />
        <Route path="profile" element={<ProviderProfile />} />
        <Route path="wallet" element={<ProviderWallet />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}