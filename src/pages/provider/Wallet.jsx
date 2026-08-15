import { useEffect, useState } from 'react';
import {
  Wallet,
  Landmark,
  ArrowUpFromLine,
  ArrowDownToLine,
  CreditCard,
  RotateCcw,
  Save,
} from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { PageLoader } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatINR, formatDateTime } from '../../utils/format';

const txnMeta = {
  RECHARGE: { label: 'Added money', icon: ArrowDownToLine, color: 'bg-emerald-100 text-emerald-600' },
  PAYMENT: { label: 'Booking payment', icon: CreditCard, color: 'bg-brand-100 text-brand-600' },
  REFUND: { label: 'Refund reversed', icon: RotateCcw, color: 'bg-amber-100 text-amber-600' },
  EARNING: { label: 'Booking earning', icon: ArrowDownToLine, color: 'bg-emerald-100 text-emerald-600' },
  WITHDRAWAL: { label: 'Withdrawal', icon: ArrowUpFromLine, color: 'bg-red-100 text-red-600' },
};

const emptyBank = { accountHolder: '', accountNumber: '', ifsc: '', bankName: '', upiId: '' };

export default function ProviderWallet() {
  const toast = useToast();
  const { provider, updateProvider } = useAuth();
  const [balance, setBalance] = useState(0);
  const [bankDetails, setBankDetails] = useState(emptyBank);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [savingBank, setSavingBank] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);

  const fetchWallet = async () => {
    try {
      const { data } = await api.get('/wallet/provider');
      setBalance(data.balance);
      setBankDetails({ ...emptyBank, ...data.bankDetails });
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

  const hasBank = Boolean(bankDetails.accountNumber && bankDetails.ifsc);

  const saveBank = async () => {
    if (!bankDetails.accountHolder || !bankDetails.accountNumber || !bankDetails.ifsc || !bankDetails.bankName) {
      toast.error('Fill account holder, account number, IFSC and bank name');
      return;
    }
    setSavingBank(true);
    try {
      const { data } = await api.put('/wallet/provider/bank', bankDetails);
      setBankDetails({ ...emptyBank, ...data.bankDetails });
      toast.success('Bank details saved to wallet');
      updateProvider({ ...provider, bankDetails: data.bankDetails });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSavingBank(false);
    }
  };

  const withdraw = async () => {
    const amt = Number(withdrawAmount);
    if (!amt || amt < 100) {
      toast.error('Enter a valid amount (min ₹100)');
      return;
    }
    setWithdrawing(true);
    try {
      const { data } = await api.post('/wallet/provider/withdraw', { amount: amt });
      setBalance(data.balance);
      toast.success(`Withdrawal of ${formatINR(amt)} initiated`);
      updateProvider({ ...provider, wallet: data.balance });
      setWithdrawAmount('');
      await fetchWallet();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setWithdrawing(false);
    }
  };

  if (loading) return <PageLoader label="Loading wallet..." />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">Wallet & Payouts</h1>

      <div className="card overflow-hidden">
        <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 p-5 text-white">
          <div className="flex items-center justify-between">
            <span className="text-sm text-emerald-100">Earnings Wallet</span>
            <Wallet className="h-5 w-5 text-emerald-200" />
          </div>
          <p className="mt-2 text-4xl font-extrabold tracking-tight">{formatINR(balance)}</p>
          <p className="mt-1 text-xs text-emerald-200">
            Booking payments from customers are credited here instantly.
          </p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="flex items-center gap-2 font-bold text-slate-900">
            <Landmark className="h-5 w-5 text-brand-600" /> Bank Details
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Add your bank account to withdraw wallet earnings.
          </p>
          <div className="mt-4 space-y-3">
            <div>
              <label className="label">Account holder name</label>
              <input
                value={bankDetails.accountHolder}
                onChange={(e) => setBankDetails({ ...bankDetails, accountHolder: e.target.value })}
                placeholder="e.g. Sunrise Parking Co."
                className="input"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Account number</label>
                <input
                  value={bankDetails.accountNumber}
                  onChange={(e) => setBankDetails({ ...bankDetails, accountNumber: e.target.value.replace(/\s/g, '') })}
                  placeholder="123456789012"
                  inputMode="numeric"
                  className="input"
                />
              </div>
              <div>
                <label className="label">IFSC code</label>
                <input
                  value={bankDetails.ifsc}
                  onChange={(e) => setBankDetails({ ...bankDetails, ifsc: e.target.value.toUpperCase() })}
                  placeholder="HDFC0001234"
                  className="input uppercase"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Bank name</label>
                <input
                  value={bankDetails.bankName}
                  onChange={(e) => setBankDetails({ ...bankDetails, bankName: e.target.value })}
                  placeholder="e.g. HDFC Bank"
                  className="input"
                />
              </div>
              <div>
                <label className="label">UPI ID (optional)</label>
                <input
                  value={bankDetails.upiId}
                  onChange={(e) => setBankDetails({ ...bankDetails, upiId: e.target.value })}
                  placeholder="yourname@bank"
                  className="input"
                />
              </div>
            </div>
            <button onClick={saveBank} disabled={savingBank} className="btn-primary w-full">
              <Save className="h-4 w-4" /> {savingBank ? 'Saving...' : 'Save Bank Details'}
            </button>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="flex items-center gap-2 font-bold text-slate-900">
            <ArrowUpFromLine className="h-5 w-5 text-brand-600" /> Withdraw
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Transfer wallet earnings to your linked bank account.
          </p>
          <div className="mt-4 space-y-3">
            <div>
              <label className="label">Amount</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-semibold text-slate-400">
                  ₹
                </span>
                <input
                  type="number"
                  min={100}
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className="input pl-8"
                  placeholder="Enter amount to withdraw"
                />
              </div>
            </div>
            <button
              onClick={withdraw}
              disabled={!hasBank || withdrawing || Number(withdrawAmount) > balance}
              className="btn-primary w-full"
            >
              {withdrawing ? 'Processing...' : `Withdraw ${withdrawAmount ? formatINR(withdrawAmount) : ''}`.trim() || 'Withdraw'}
            </button>
            {!hasBank ? (
              <p className="text-center text-xs text-amber-600">
                Add your bank details first to enable withdrawals.
              </p>
            ) : Number(withdrawAmount) > balance ? (
              <p className="text-center text-xs text-amber-600">
                Amount exceeds available balance of {formatINR(balance)}.
              </p>
            ) : (
              <p className="text-center text-xs text-slate-400">
                Withdrawing to {bankDetails.bankName} ••••{String(bankDetails.accountNumber).slice(-4)}.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <h2 className="border-b border-slate-100 p-5 pb-3 font-bold text-slate-900">
          Transaction History
        </h2>
        {transactions.length === 0 ? (
          <div className="p-5">
            <EmptyState title="No transactions yet" description="Your earnings will appear here." />
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {transactions.map((t) => {
              const meta = txnMeta[t.type] || txnMeta.EARNING;
              const Icon = meta.icon;
              const credit = t.type === 'EARNING';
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
    </div>
  );
}