'use client';
import { useState } from 'react';
import Panel, { Field } from './Panel';

export default function SettingsPanel({ goldRate, usdRate, multiplier, labor, unsoldCount, who, role, onSave, onClose }) {
  const [f, setF] = useState({
    rate: String(goldRate),
    usd: String(usdRate),
    mult: String(multiplier),
    labor: String(labor)
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const v = { rate: parseFloat(f.rate), usd: parseFloat(f.usd), mult: parseFloat(f.mult), labor: parseFloat(f.labor) };
  const valid = Object.values(v).every((x) => x > 0);
  const rateChanged = v.rate !== goldRate;
  const changed = rateChanged || v.usd !== usdRate || v.mult !== multiplier || v.labor !== labor;

  async function save() {
    if (!valid) return setError('Every value must be a number greater than 0');
    if (rateChanged && !confirm(`Set gold rate to ₹${v.rate.toLocaleString('en-IN')}/g and re-price ${unsoldCount} unsold order(s)?`)) return;
    setError('');
    setBusy(true);
    const ok = await onSave({ rate: v.rate, usdRate: v.usd, multiplier: v.mult, labor: v.labor });
    if (!ok) setBusy(false);
  }

  return (
    <Panel
      title="Settings"
      onClose={onClose}
      footer={
        <button className="btn flex-1" onClick={save} disabled={busy || !changed}>
          {busy ? 'Saving…' : 'Save settings'}
        </button>
      }
    >
      <div className="space-y-5">
        <section className="space-y-3 rounded-xl border border-line p-4">
          <h3 className="font-medium">Gold rate</h3>
          <Field label="Rate (₹ per gram)">
            <input className="input" type="number" step="100" value={f.rate} onChange={set('rate')} />
          </Field>
          <p className="text-xs text-muted">
            Changing this re-prices the {unsoldCount} unsold order(s). Sold orders keep the rate they were sold at.
          </p>
        </section>

        <section className="space-y-3 rounded-xl border border-line p-4">
          <h3 className="font-medium">Dollar rate</h3>
          <Field label="₹ per $1">
            <input className="input" type="number" step="0.01" value={f.usd} onChange={set('usd')} />
          </Field>
          <p className="text-xs text-muted">Used to turn rupee totals into dollars. Already-sold orders keep their saved dollar amount.</p>
        </section>

        <section className="space-y-3 rounded-xl border border-line p-4">
          <h3 className="font-medium">Defaults for new orders</h3>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Multiplier">
              <input className="input" type="number" step="0.001" value={f.mult} onChange={set('mult')} />
            </Field>
            <Field label="L Charges (₹/g)">
              <input className="input" type="number" step="1" value={f.labor} onChange={set('labor')} />
            </Field>
          </div>
        </section>

        {error && <div className="text-sm text-danger">{error}</div>}

        <section className="rounded-xl bg-surface-1 p-4 text-sm text-muted">
          Signed in as <strong className="text-[#202124]">{who}</strong> ({role}). These settings are shared by everyone who signs in.
        </section>
      </div>
    </Panel>
  );
}
