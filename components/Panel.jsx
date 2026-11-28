'use client';
import { useEffect } from 'react';

// Slide-in side panel used by every add/edit form.
export default function Panel({ title, onClose, children, footer, badge }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-surface shadow-2xl">
        <div className="flex items-center justify-between border-b border-line-soft px-5 py-3">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-medium">{title}</h2>
            {badge}
          </div>
          <button onClick={onClose} className="text-2xl leading-none text-muted" aria-label="Close">×</button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        <div className="flex items-center gap-2 border-t border-line-soft px-5 py-3">{footer}</div>
      </aside>
    </div>
  );
}

export function Tabs({ tabs, active, onChange }) {
  return (
    <div className="mb-4 flex gap-1 border-b border-line-soft">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={`px-4 py-2 text-sm font-medium ${
            active === t.id ? 'border-b-2 border-primary text-primary' : 'text-muted'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function Field({ label, error, children, full }) {
  return (
    <label className={`block ${full ? 'col-span-2' : ''}`}>
      <span className="label">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-danger">{error}</span>}
    </label>
  );
}

export function CalcRow({ label, value, valueClass = '' }) {
  return (
    <div className="row-calc">
      <span className="text-muted">{label}</span>
      <span className={`font-medium tabular-nums ${valueClass}`}>{value}</span>
    </div>
  );
}

export function MemoBanner({ memo, items, bill, paid }) {
  if (!memo) return null;
  const bal = bill - paid;
  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg bg-surface-2 px-3 py-2 text-xs">
      <strong>Memo {memo}</strong>
      <span>Items: {items}</span>
      <span>Bill: ${bill.toLocaleString('en-IN')}</span>
      <span>Paid: ${paid.toLocaleString('en-IN')}</span>
      <span className={bal > 0 ? 'text-danger' : 'text-good'}>Balance: ${Math.abs(bal).toLocaleString('en-IN')}</span>
    </div>
  );
}
