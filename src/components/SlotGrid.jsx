import { SquareParking } from 'lucide-react';

export const SlotGrid = ({ slots, selectedSlotId, onSelect, disabled }) => {
  if (!slots?.length) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 py-10 text-slate-400">
        <SquareParking className="h-8 w-8" />
        <p className="text-sm">No slots available</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-4 gap-2 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8">
      {slots.map((slot) => {
        const isSelected = selectedSlotId === slot._id;
        const isDisabled = slot.status !== 'AVAILABLE' || disabled;
        const base =
          'flex h-14 flex-col items-center justify-center rounded-xl text-xs font-bold ring-1 ring-inset transition-colors';
        const statusCls = {
          AVAILABLE: 'bg-emerald-50 text-emerald-700 ring-emerald-200 hover:bg-emerald-100',
          BOOKED: 'bg-amber-50 text-amber-600 ring-amber-200',
          OCCUPIED: 'bg-blue-50 text-blue-600 ring-blue-200',
          MAINTENANCE: 'bg-slate-100 text-slate-400 ring-slate-200',
        }[slot.status];
        const selectedCls = isSelected
          ? 'bg-brand-600 text-white ring-brand-600 hover:bg-brand-600'
          : statusCls;

        return (
          <button
            key={slot._id}
            disabled={isDisabled}
            onClick={() => onSelect && onSelect(slot)}
            className={`${base} ${selectedCls} ${isDisabled ? 'cursor-not-allowed opacity-80' : 'cursor-pointer'}`}
            title={`${slot.slotNumber} — ${slot.status}`}
          >
            <span>{slot.slotNumber}</span>
            <span className="text-[9px] font-medium uppercase opacity-70">
              {slot.status === 'AVAILABLE' ? 'Free' : slot.status.toLowerCase()}
            </span>
          </button>
        );
      })}
    </div>
  );
};