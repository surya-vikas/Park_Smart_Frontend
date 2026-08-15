import { useRef, useState } from 'react';

export const OtpInput = ({ length = 6, value, onChange, disabled }) => {
  const [boxes, setBoxes] = useState(Array(length).fill(''));
  const refs = useRef([]);

  const handleChange = (idx, val) => {
    const char = val.replace(/\D/g, '').slice(-1);
    const next = [...boxes];
    next[idx] = char;
    setBoxes(next);
    onChange(next.join(''));
    if (char && idx < length - 1) refs.current[idx + 1]?.focus();
  };

  const handleKey = (idx, e) => {
    if (e.key === 'Backspace' && !boxes[idx] && idx > 0) {
      refs.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    const next = Array(length).fill('');
    for (let i = 0; i < text.length; i++) next[i] = text[i];
    setBoxes(next);
    onChange(next.join(''));
    refs.current[Math.min(text.length, length - 1)]?.focus();
  };

  return (
    <div className="flex justify-center gap-2" onPaste={handlePaste}>
      {boxes.map((b, i) => (
        <input
          key={i}
          ref={(el) => (refs.current[i] = el)}
          inputMode="numeric"
          maxLength={2}
          disabled={disabled}
          value={value ? value[i] || '' : b}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKey(i, e)}
          className="h-12 w-10 rounded-xl border-0 text-center text-lg font-bold text-slate-900 ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-brand-500 focus:outline-none disabled:opacity-50 sm:w-12"
        />
      ))}
    </div>
  );
};