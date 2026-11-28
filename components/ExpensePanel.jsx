'use client';
import { useState } from 'react';
import Panel, { Field } from './Panel';
import { EK, EXPENSE_CATEGORIES } from '@/lib/keys';
import { addRecord, updateRecord, deleteRecord, nextSr } from '@/lib/data';
import { today } from '@/lib/format';

export default function ExpensePanel({ row, expenses, canDelete, onClose, onSaved }) {
  const editing = !!row;
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [f, setF] = useState(() => ({
    date: row?.[EK.date] || today(),
    category: row?.[EK.category] || 'Travel',
    description: row?.[EK.description] || '',
    amount: row?.[EK.amount] || '',
    seller: row?.[EK.seller] || '',
    notes: row?.[EK.notes] || '',
    reimbursed: row?.[EK.reimbursed] === true || row?.[EK.reimbursed] === 'true',
    reimbursementDate: row?.[EK.reimbursementDate] || ''
  }));
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  function toggleReimbursed(e) {
    const checked = e.target.checked;
    setF((s) => ({ ...s, reimbursed: checked, reimbursementDate: checked && !s.reimbursementDate ? today() : s.reimbursementDate }));
  }

  async function save() {
    const e = {};
    if (!f.category) e.category = 'Required';
    if (!f.amount.trim() || isNaN(parseFloat(f.amount)) || parseFloat(f.amount) < 0) e.amount = 'Enter a valid amount';
    if (!f.date) e.date = 'Required';
    setErrors(e);
    if (Object.keys(e).length) return setSaveError('Please fix the highlighted fields.');
    setSaveError('');
    setSaving(true);

    const data = {
      [EK.date]: f.date,
      [EK.category]: f.category,
      [EK.description]: f.description.trim(),
      [EK.amount]: String(parseFloat(f.amount)),
      [EK.seller]: f.seller.trim(),
      [EK.notes]: f.notes.trim(),
      [EK.reimbursed]: f.reimbursed,
      [EK.reimbursementDate]: f.reimbursed ? f.reimbursementDate || '' : ''
    };
    try {
      if (editing) {
        data[EK.sr] = row[EK.sr];
        await updateRecord('expenses', row._id, data);
        onSaved(`Expense #${row[EK.sr]} updated`);
      } else {
        const sr = nextSr(expenses);
        data[EK.sr] = String(sr);
        await addRecord('expenses', data);
        onSaved(`Expense #${sr} created`);
      }
    } catch (err) {
      console.error(err);
      setSaveError('Error saving. Please try again.');
      setSaving(false);
    }
  }

  async function remove() {
    if (!confirm(`Delete expense #${row[EK.sr]}? This cannot be undone.`)) return;
    setSaving(true);
    try {
      await deleteRecord('expenses', row, expenses);
      onSaved('Expense deleted');
    } catch (err) {
      console.error(err);
      setSaveError('Could not delete. Please try again.');
      setSaving(false);
    }
  }

  return (
    <Panel
      title={editing ? `Edit Expense #${row[EK.sr]}` : 'New Expense'}
      onClose={onClose}
      footer={
        <>
          {editing && canDelete && <button className="btn bg-danger hover:bg-danger/90" onClick={remove} disabled={saving}>Delete</button>}
          <button className="btn flex-1" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label="Date *" error={errors.date}><input className="input" type="date" value={f.date} onChange={set('date')} /></Field>
        <Field label="Category *" error={errors.category}>
          <select className="input" value={f.category} onChange={set('category')}>
            {EXPENSE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Description" full><input className="input" value={f.description} onChange={set('description')} placeholder="e.g. Flight to Mumbai" /></Field>
        <Field label="Amount ($) *" error={errors.amount}><input className="input" type="number" step="0.01" value={f.amount} onChange={set('amount')} placeholder="0.00" /></Field>
        <Field label="Seller"><input className="input" value={f.seller} onChange={set('seller')} placeholder="e.g. Aakash" /></Field>
        <Field label="Notes" full><input className="input" value={f.notes} onChange={set('notes')} placeholder="Any notes…" /></Field>
        <label className="col-span-2 flex items-center gap-2 text-sm">
          <input type="checkbox" className="h-4 w-4" checked={f.reimbursed} onChange={toggleReimbursed} /> Reimbursed
        </label>
        {f.reimbursed && (
          <Field label="Reimbursement Date" full><input className="input" type="date" value={f.reimbursementDate} onChange={set('reimbursementDate')} /></Field>
        )}
      </div>
      {saveError && <div className="mt-3 text-sm text-danger">{saveError}</div>}
    </Panel>
  );
}
