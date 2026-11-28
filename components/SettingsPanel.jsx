'use client';
import { useState } from 'react';
import Panel, { Field } from './Panel';

export default function SettingsPanel({ goldRate, unsoldCount, who, role, onSave, onClose }) {
  const [rate, setRate] = useState(String(goldRate));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const value = parseFloat(rate);
  const changed = value > 0 && value !== goldRate;

  async function save() {
    if (!(value > 0)) return setError('Enter a valid rate');
    if (!confirm(`Set gold rate to ₹${value.toLocaleString('en-IN')}/g and re-price ${unsoldCount} unsold order(s)?`)) return;
    setError('');
    setBusy(true);
    const ok = await onSave(value);
    if (!ok) setBusy(false);
  }

  return (
    <Panel
      title="Settings"
      onClose={onClose}
      footer={
        <button className="btn flex-1" onClick={save} disabled={busy || !changed}>
          {busy ? 'Updating…' : 'Update gold rate'}
        </button>
      }
    >
      <div className="space-y-5">
        <section className="space-y-3 rounded-xl border border-line p-4">
          <h3 className="font-medium">Gold rate</h3>
          <Field label="Rate (₹ per gram)" error={error}>
            <input className="input" type="number" step="100" value={rate} onChange={(e) => setRate(e.target.value)} />
          </Field>
          <p className="text-xs text-muted">
            Changing this re-prices the {unsoldCount} unsold order(s). Sold orders keep the rate they were sold at.
          </p>
        </section>
        <section className="rounded-xl bg-surface-1 p-4 text-sm text-muted">
          Signed in as <strong className="text-[#202124]">{who}</strong> ({role})
        </section>
      </div>
    </Panel>
  );
}
