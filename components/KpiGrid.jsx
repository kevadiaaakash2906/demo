'use client';
import { useEffect, useRef, useState } from 'react';

// Numbers count up smoothly when they appear or change.
function useCountUp(target, ms = 700) {
  const [value, setValue] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setValue(target); from.current = target; return; }
    const start = performance.now();
    const begin = from.current;
    let raf;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / ms);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(begin + (target - begin) * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
      else from.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return value;
}

const group = (v) => Math.round(Math.abs(v)).toLocaleString('en-IN');
const FORMAT = {
  int: (v) => group(v),
  inr: (v) => (v < 0 ? '-' : '') + '₹' + group(v),
  usd: (v) => (v < 0 ? '-' : '') + '$' + group(v)
};
const ACCENT = { good: 'border-l-good', danger: 'border-l-danger' };
const TEXT = { good: 'text-good', danger: 'text-danger' };

function Kpi({ item, loading, index }) {
  const v = useCountUp(loading ? 0 : item.value);
  return (
    <div
      className={`animate-fade-up rounded-xl border border-l-4 border-line bg-surface p-3 shadow-sm ${ACCENT[item.tone] || 'border-l-primary'}`}
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="text-[11px] font-medium uppercase tracking-wide text-muted">{item.label}</div>
      <div className={`mt-1 text-xl font-semibold tabular-nums sm:text-2xl ${TEXT[item.tone] || ''}`}>
        {loading ? '—' : FORMAT[item.format](v)}
      </div>
      <div className="mt-0.5 h-4 truncate text-xs text-muted">{loading ? '' : item.sub || ''}</div>
    </div>
  );
}

export default function KpiGrid({ items, loading }) {
  return (
    <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((item, i) => <Kpi key={item.label} item={item} loading={loading} index={i} />)}
    </div>
  );
}
