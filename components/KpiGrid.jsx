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
const sign = (v) => (v < 0 && Math.round(Math.abs(v)) > 0 ? '-' : '');
const FORMAT = {
  int: (v) => group(v),
  inr: (v) => sign(v) + '₹' + group(v),
  usd: (v) => sign(v) + '$' + group(v),
  ct: (v) => v.toFixed(2) + ' ct',
  g: (v) => v.toFixed(1) + ' g'
};
const ACCENT = { good: 'border-l-good', danger: 'border-l-danger' };
const TEXT = { good: 'text-good', danger: 'text-danger' };

function Kpi({ item, loading, index }) {
  const v = useCountUp(loading ? 0 : item.value);
  return (
    <div
      className={`animate-fade-up rounded-xl border border-l-4 border-line bg-surface p-3 shadow-sm ${ACCENT[item.tone] || 'border-l-primary'}`}
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="text-[11px] font-medium uppercase tracking-wide text-muted">{item.label}</div>
      <div className={`mt-1 text-xl font-semibold tabular-nums sm:text-2xl ${TEXT[item.tone] || ''}`}>
        {loading ? '—' : FORMAT[item.format](v)}
      </div>
      <div className="mt-0.5 min-h-4 truncate text-xs text-muted" title={item.sub}>{loading ? '' : item.sub || ''}</div>
      {item.note && !loading && <div className="truncate text-[11px] text-muted/80" title={item.note}>{item.note}</div>}
    </div>
  );
}

// One stacked bar (e.g. orders by payment status) with a legend underneath.
function Breakdown({ bar }) {
  const [on, setOn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOn(true), 80); return () => clearTimeout(t); }, []);
  const fmt = FORMAT[bar.format] || FORMAT.int;
  const total = bar.segments.reduce((s, x) => s + x.value, 0);
  const visible = bar.segments.filter((s) => s.value > 0);

  return (
    <div className="animate-fade-up rounded-xl border border-line bg-surface p-3 shadow-sm">
      <div className="mb-2 flex items-baseline justify-between">
        <span className="text-[11px] font-medium uppercase tracking-wide text-muted">{bar.title}</span>
        <span className="text-xs text-muted">{fmt(total)} total</span>
      </div>
      <div className="flex h-3 gap-0.5 overflow-hidden rounded-full bg-surface-2">
        {total > 0 &&
          visible.map((s) => (
            <div
              key={s.label}
              className="h-full transition-[width] duration-700 ease-out"
              style={{ width: on ? `${(s.value / total) * 100}%` : '0%', background: s.color }}
              title={`${s.label}: ${fmt(s.value)}`}
            />
          ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {bar.segments.map((s) => (
          <span key={s.label} className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full" style={{ background: s.color }} />
            <span className="text-muted">{s.label}</span>
            <span className="font-medium tabular-nums">{fmt(s.value)}</span>
            {total > 0 && <span className="text-muted">({Math.round((s.value / total) * 100)}%)</span>}
          </span>
        ))}
      </div>
    </div>
  );
}

// First four cards are always visible. On a phone the rest sit behind "More details";
// on a large screen everything is shown.
export default function KpiGrid({ kpis, loading }) {
  const [open, setOpen] = useState(false);
  const main = kpis.items.slice(0, 4);
  const extra = kpis.items.slice(4);
  const hasMore = extra.length > 0 || kpis.bar;

  return (
    <div className="mb-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {main.map((item, i) => <Kpi key={item.label} item={item} loading={loading} index={i} />)}
      </div>

      {hasMore && (
        <>
          <div
            className={`grid transition-[grid-template-rows] duration-300 ease-out lg:grid-rows-[1fr] ${
              open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
            }`}
          >
            <div className="overflow-hidden">
              <div className="grid grid-cols-2 gap-3 pt-3 lg:grid-cols-4">
                {extra.map((item, i) => <Kpi key={item.label} item={item} loading={loading} index={i} />)}
              </div>
              {kpis.bar && !loading && <div className="pt-3"><Breakdown bar={kpis.bar} /></div>}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="mx-auto mt-2 flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium text-primary hover:bg-primary-soft lg:hidden"
          >
            {open ? 'Hide details' : 'More details'}
            <span className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`}>▾</span>
          </button>
        </>
      )}
    </div>
  );
}
