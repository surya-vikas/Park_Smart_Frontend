import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, QrCode, CheckCircle2, ShieldCheck, Loader2, Wallet } from 'lucide-react';
import { formatINR } from '../utils/format';

const UPI_IDS = [
  'parksmart.upi@hdfcbank',
  'parksmart.pay@okaxis',
  'parkinghub@ybl',
  'parksmart@icici',
  'parksmart.pay@okhdfcbank',
];

const randomRef = () => 'PS' + Date.now().toString().slice(-6) + Math.floor(Math.random() * 90 + 10);

export const RechargeQrModal = ({ amount, onPaid, onClose }) => {
  const [upiId] = useState(() => UPI_IDS[Math.floor(Math.random() * UPI_IDS.length)]);
  const [ref] = useState(randomRef);
  const [step, setStep] = useState('pay');

  const amt = Number(amount);
  const upiString = `upi://pay?pa=${upiId}&pn=ParkSmart&am=${amt.toFixed(2)}&cu=INR&tn=Wallet Recharge&tr=${ref}`;

  const handlePaid = () => {
    setStep('processing');
    setTimeout(() => {
      setStep('done');
      setTimeout(onPaid, 900);
    }, 1400);
  };

  return (
    <div className="fixed inset-0 z-[999] flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-slate-900/50" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-t-2xl bg-white shadow-xl sm:rounded-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-3.5">
          <h3 className="font-semibold text-slate-900">Recharge Wallet</h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 py-5">
          {step === 'pay' && (
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-2 rounded-xl bg-emerald-50 py-2.5 text-emerald-700">
                <Wallet className="h-4 w-4" />
                <span className="text-sm font-semibold">Pay {formatINR(amt)} to recharge your wallet</span>
              </div>

              <div className="mx-auto w-fit rounded-2xl bg-white p-4 ring-1 ring-slate-200">
                <QRCodeSVG value={upiString} size={190} level="M" fgColor="#0f172a" />
              </div>

              <div className="space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Amount</span>
                  <span className="font-bold text-slate-900">{formatINR(amt)}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500">UPI ID</span>
                  <span className="truncate font-semibold text-slate-900">{upiId}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Ref</span>
                  <span className="font-mono font-semibold text-slate-900">{ref}</span>
                </div>
              </div>

              <div className="flex items-start gap-2 text-xs text-slate-500">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                <p>
                  Scan with any UPI app (Google Pay, PhonePe, Paytm) using the QR code above. This is a demo QR —
                  no real payment is processed.
                </p>
              </div>

              <button onClick={handlePaid} className="btn-primary w-full !py-3">
                <QrCode className="h-4 w-4" /> I have made the payment
              </button>
              <button onClick={onClose} className="btn-secondary w-full">
                Cancel
              </button>
            </div>
          )}

          {step === 'processing' && (
            <div className="flex flex-col items-center py-10 text-center">
              <Loader2 className="h-10 w-10 animate-spin text-brand-600" />
              <p className="mt-4 font-semibold text-slate-900">Confirming your payment...</p>
              <p className="mt-1 text-sm text-slate-500">Please wait while we verify the transaction</p>
            </div>
          )}

          {step === 'done' && (
            <div className="flex flex-col items-center py-10 text-center">
              <CheckCircle2 className="h-14 w-14 text-emerald-500" />
              <p className="mt-4 text-lg font-bold text-slate-900">Payment received!</p>
              <p className="mt-1 text-sm text-slate-500">
                {formatINR(amt)} will be added to your wallet
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};