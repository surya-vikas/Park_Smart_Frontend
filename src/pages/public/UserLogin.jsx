import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ParkingSquare, Phone, ArrowLeft } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { OtpInput } from '../../components/OtpInput';

export default function UserLogin() {
  const [mobile, setMobile] = useState('');
  const [step, setStep] = useState(1);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const { setSession } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const requestOtp = async () => {
    if (!/^[0-9]{10}$/.test(mobile)) {
      toast.error('Enter a valid 10-digit mobile number');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/user/request-otp', { mobile });
      toast.info(data.message);
      setStep(2);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    if (otp.length !== 6) {
      toast.error('Enter the 6-digit OTP');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/user/verify-otp', { mobile, otp });
      setSession('user', data.token, data.user);
      toast.success('Welcome to ParkSmart!');
      navigate('/home');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-brand-50 via-slate-50 to-slate-100">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10">
        <Link to="/" className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-brand-600">
          <ArrowLeft className="h-4 w-4" /> Back home
        </Link>

        <div className="card p-6 sm:p-8">
          <div className="mb-6 flex flex-col items-center text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-white">
              <ParkingSquare className="h-6 w-6" />
            </span>
            <h1 className="mt-3 text-2xl font-extrabold text-slate-900">User Login</h1>
            <p className="mt-1 text-sm text-slate-500">
              {step === 1 ? 'Enter your mobile number to get an OTP' : `Enter the OTP sent to ${mobile}`}
            </p>
          </div>

          {step === 1 ? (
            <>
              <label className="label" htmlFor="user-mobile">Mobile number</label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="user-mobile"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                  placeholder="9876543210"
                  className="input pl-10"
                />
              </div>
              <button onClick={requestOtp} disabled={loading} className="btn-primary mt-5 w-full py-3">
                {loading ? 'Sending OTP...' : 'Send OTP'}
              </button>
            </>
          ) : (
            <>
              <OtpInput value={otp} onChange={setOtp} disabled={loading} />
              <button onClick={verifyOtp} disabled={loading} className="btn-primary mt-5 w-full py-3">
                {loading ? 'Verifying...' : 'Verify & Login'}
              </button>
              <button
                onClick={() => {
                  setStep(1);
                  setOtp('');
                }}
                className="btn-ghost mt-2 w-full"
              >
                Change number
              </button>
            </>
          )}
        </div>

        <p className="mt-6 text-center text-sm text-slate-500">
          Are you a parking provider?{' '}
          <Link to="/provider/login" className="font-semibold text-brand-600 hover:underline">
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
}