import { Loader2 } from 'lucide-react';

export const Spinner = ({ className = '' }) => (
  <Loader2 className={`h-6 w-6 animate-spin text-brand-600 ${className}`} />
);

export const PageLoader = ({ label = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center gap-3 py-20">
    <Spinner className="h-8 w-8" />
    <p className="text-sm text-slate-500">{label}</p>
  </div>
);