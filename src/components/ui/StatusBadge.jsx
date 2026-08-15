const styles = {
  AVAILABLE: 'bg-emerald-100 text-emerald-700',
  BOOKED: 'bg-amber-100 text-amber-700',
  OCCUPIED: 'bg-blue-100 text-blue-700',
  MAINTENANCE: 'bg-slate-200 text-slate-600',
  UPCOMING: 'bg-indigo-100 text-indigo-700',
  COMPLETED: 'bg-emerald-100 text-emerald-700',
  CANCELLED: 'bg-red-100 text-red-600',
};

export const StatusBadge = ({ status }) => {
  const cls = styles[status] || 'bg-slate-100 text-slate-600';
  return <span className={`badge ${cls}`}>{status}</span>;
};