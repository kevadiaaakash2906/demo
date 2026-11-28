'use client';
import { useState } from 'react';
import { Field } from './Panel';
import { fmtMoney } from '@/lib/format';

// List of payments (amount + date) with an "add installment" row.
export default function Installments({ items, onChange, bill, error }) {
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [err, setErr] = useState('');

  const paid = items.reduce((s, i) => s + (parseFloat(i.amount) || 0), 0);
  const remaining = bill - paid;

  function add() {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0 || !date) return setErr('Enter a valid amount and date');
    setErr('');
    onChange([...items, { amount: amt, date }]);
    setAmount('');
    setDate('');
  }

  return (
    <div className="space-y-2">
      <div className="label">Installments</div>
      <div className="flex flex-wrap gap-2">
        {items.map((inst, i) => (
          <span key={i} className="chip">
            ${fmtMoney(inst.amount)} · {inst.date}
            <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label="Remove">×</button>
          </span>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <input className="input" type="number" min="0" step="1" placeholder="Amount $" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <div className="flex items-center gap-3">
        <button type="button" className="btn btn-secondary flex-1" onClick={add}>+ Add installment</button>
        {bill > 0 && (
          <span className={`text-xs ${remaining < 0 ? 'text-danger' : remaining === 0 ? 'text-good' : 'text-muted'}`}>
            {remaining < 0 ? `Overpaid by $${fmtMoney(-remaining)}` : remaining === 0 ? 'Fully paid' : `Remaining: $${fmtMoney(remaining)}`}
          </span>
        )}
      </div>
      {(err || error) && <div className="text-xs text-danger">{err || error}</div>}
    </div>
  );
}
