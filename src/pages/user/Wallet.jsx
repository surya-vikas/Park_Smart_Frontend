import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  ArrowDownToLine,
  ArrowUpFromLine,
  Plus,
  CreditCard,
  RotateCcw,
} from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { PageLoader } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { RechargeQrModal } from '../../components/RechargeQrModal';
import { formatINR, formatDateTime } from '../../utils/format';

const QUICK_AMOUNTS = [100, 200, 500, 1000];

const txnMeta = {
  RECHARGE: { label: 'Added money', icon: ArrowDownToLine, color: 'bg-emerald-100 text-emerald-600' },
  PAYMENT: { label: 'Booking payment', icon: CreditCard, color: 'bg-brand-100 text-brand-600' },
  REFUND: { label: 'Booking refund', icon: RotateCcw, color: 'bg-amber-100 text-amber-600' },
  EARNING: { label: 'Earning', icon: ArrowDownToLine, color: 'bg-emerald-100 text-emerald-600' },
  WITHDRAWAL: { label: 'Withdrawal', icon: ArrowUpFromLine, color: 'bg-red-100 text-red-600' },
};

export default function WalletPage() {
  const toast = useToast();
  const { user, updateUser } = useAuth();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState(100);
  const [recharging, setRecharging] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  const fetchWallet = async () => {
    try {
      const { data } = await api.get('/wallet/me');
      setBalance(data.balance);
      setTransactions(data.transactions);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWallet();
  }, []);

  const recharge = async () => {
    const amt = Number(amount);
    if (!amt || amt < 10) {
      toast.error('Enter a valid amount (min ₹10)');
      return;
    }
    setRecharging(true);
    setQrOpen(false);
    try {
      const { data } = await api.post('/wallet/recharge', { amount: amt });
      setBalance(data.balance);
      toast.success(`Recharged ${formatINR(data.balance - balance)}`);
      updateUser({ ...user, wallet: data.balance });
      await fetchWallet();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setRecharging(false);
    }
  };

  const openQr = () => {
    const amt = Number(amount);
    if (!amt || amt < 10) {
      toast.error('Enter a valid amount (min ₹10)');
      return;
    }
    setQrOpen(true);
  };

  if (loading) return <PageLoader label="Loading wallet..." />;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-slate-900">Wallet</h1>

      <div className="card overflow-hidden">
        <div className="bg-gradient-to-br from-brand-600 to-brand-800 p-5 text-white">
          <div className="flex items-center justify-between">
            <span className="text-sm text-brand-100">ParkSmart Wallet</span>
            <Wallet className="h-5 w-5 text-brand-200" />
          </div>
          <p className="mt-2 text-4xl font-extrabold tracking-tight">{formatINR(balance)}</p>
          <p className="mt-1 text-xs text-brand-200">
            Pay for parking instantly from your wallet
          </p>
        </div>

        <div className="p-5">
          <h3 className="font-semibold text-slate-900">Add Money</h3>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {QUICK_AMOUNTS.map((a) => (
              <button
                key={a}
                onClick={() => setAmount(a)}
                className={`rounded-xl px-2 py-2.5 text-sm font-bold ring-1 ring-inset ${
                  Number(amount) === a
                    ? 'bg-brand-600 text-white ring-brand-600'
                    : 'bg-white text-slate-600 ring-slate-300 hover:bg-slate-50'
                }`}
              >
                ₹{a}
              </button>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <div className="relative flex-1">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-semibold text-slate-400">
                ₹
              </span>
              <input
                type="number"
                min={10}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="input pl-8"
                placeholder="Enter amount"
              />
            </div>
            <button onClick={openQr} className="btn-primary !px-5">
              <Plus className="h-4 w-4" /> Add Money
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Pay via UPI QR code — funds are added after you confirm payment.
          </p>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 p-5 pb-3">
          <h2 className="font-bold text-slate-900">Transaction History</h2>
          <Link to="/bookings" className="text-sm font-semibold text-brand-600 hover:underline">
            View bookings
          </Link>
        </div>
        {transactions.length === 0 ? (
          <div className="p-5">
            <EmptyState title="No transactions yet" description="Recharge your wallet to get started." />
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {transactions.map((t) => {
              const meta = txnMeta[t.type] || txnMeta.RECHARGE;
              const Icon = meta.icon;
              const credit = t.type === 'RECHARGE' || t.type === 'REFUND' || t.type === 'EARNING';
              return (
                <li key={t._id} className="flex items-center gap-3 px-5 py-3.5">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${meta.color}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {t.note || meta.label}
                    </p>
                    <p className="text-xs text-slate-400">{formatDateTime(t.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-bold ${credit ? 'text-emerald-600' : 'text-slate-800'}`}>
                      {credit ? '+' : '−'}{formatINR(t.amount)}
                    </p>
                    <p className="text-xs text-slate-400">Bal: {formatINR(t.balanceAfter)}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {qrOpen && (
        <RechargeQrModal
          amount={amount}
          onPaid={recharge}
          onClose={() => setQrOpen(false)}
        />
      )}
    </div>
  );
}