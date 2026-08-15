export const formatINR = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export const formatDate = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatTime = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
};

export const formatDateTime = (d) => `${formatDate(d)}, ${formatTime(d)}`;

export const formatDuration = (hours) => {
  const h = Number(hours);
  if (Number.isInteger(h)) return `${h} hour${h > 1 ? 's' : ''}`;
  const mins = Math.round(h * 60);
  if (mins % 60 === 0) return `${mins / 60} hour${mins / 60 > 1 ? 's' : ''}`;
  return `${mins} minutes`;
};

export const timeAgo = (d) => {
  if (!d) return '—';
  const diff = Date.now() - new Date(d).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return formatDate(d);
};