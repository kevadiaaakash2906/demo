'use client';
import { useEffect } from 'react';

// Add/edit form container: a bottom sheet on phones, a side panel on larger screens.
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
      <div className="absolute inset-0 animate-fade-in bg-black/40" onClick={onClose} />
      <aside
        className="absolute inset-x-0 bottom-0 flex h-[92%] animate-slide-up flex-col rounded-t-2xl bg-surface shadow-2xl
                   sm:inset-x-auto sm:inset-y-0 sm:right-0 sm:h-full sm:w-full sm:max-w-md sm:animate-slide-right sm:rounded-none"
      >
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-line sm:hidden" />
        <div className="flex items-center justify-between border-b border-line-soft px-5 py-3">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-medium">{title}</h2>
            {badge}
          </div>
          <button onClick={onClose} className="text-2xl leading-none text-muted" aria-label="Close">×</button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        <div className="flex items-center gap-2 border-t border-line-soft px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">{footer}</div>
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
          className={`px-4 py-2 text-sm font-medium transition-colors ${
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
