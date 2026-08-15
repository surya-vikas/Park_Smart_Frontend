import { Inbox } from 'lucide-react';

export const EmptyState = ({ title = 'Nothing here yet', description, action }) => (
  <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
      <Inbox className="h-7 w-7 text-slate-400" />
    </div>
    <div>
      <h3 className="font-semibold text-slate-800">{title}</h3>
      {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
    </div>
    {action}
  </div>
);

export const Skeleton = ({ className = '' }) => (
  <div className={`animate-pulse rounded-xl bg-slate-200 ${className}`} />
);