import { useState } from 'react';
import { Wallet, ArrowRight, Plus, CheckCircle2, Lock } from 'lucide-react';
import { Modal } from './ui/Modal';
import { formatINR } from '../utils/format';

export const WalletCheckoutModal = ({ amount, balance, onPay, onAddMoney, onClose }) => {
  const [processing, setProcessing] = useState(false);
  const [paid, setPaid] = useState(false);
  const sufficient = balance >= amount;
  const shortfall = Math.max(0, amount - balance);

  const handlePay = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setPaid(true);
      setTimeout(onPay, 700);
    }, 900);
  };

  return (
    <Modal open onClose={onClose} title="Pay from Wallet">
      <div className="space-y-4">
        <div className="rounded-2xl bg-slate-900 p-4 text-white">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Amount to pay</span>
            <Lock className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-1 text-3xl font-extrabold">{formatINR(amount)}</p>
          <p className="mt-1 text-xs text-slate-400">Paid instantly from your ParkSmart wallet</p>
        </div>

        <div className="space-y-2 rounded-2xl bg-slate-50 p-4 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Wallet balance</span>
            <span className="font-semibold text-slate-800">{formatINR(balance)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Balance after booking</span>
            <span className={`font-bold ${sufficient ? 'text-emerald-600' : 'text-red-600'}`}>
              {formatINR(Math.max(0, balance - amount))}
            </span>
          </div>
          {!sufficient && (
            <p className="flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
              <Wallet className="h-4 w-4" /> Insufficient balance — you need {formatINR(shortfall)} more.
            </p>
          )}
        </div>

        {sufficient ? (
          <button onClick={handlePay} disabled={processing || paid} className="btn-primary w-full py-3">
            {paid ? (
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5" /> Paid from Wallet
              </span>
            ) : processing ? (
              <span className="inline-flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Processing...
              </span>
            ) : (
              <span className="inline-flex items-center gap-2">
                Pay {formatINR(amount)} <ArrowRight className="h-4 w-4" />
              </span>
            )}
          </button>
        ) : (
          <button onClick={onAddMoney} className="btn-primary w-full py-3">
            <Plus className="h-4 w-4" /> Add Money to Wallet
          </button>
        )}
      </div>
    </Modal>
  );
};