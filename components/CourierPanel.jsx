'use client';
import { useState } from 'react';
import Panel, { Field } from './Panel';
import { CK } from '@/lib/keys';
import { addRecord, updateRecord, deleteRecord, nextSr } from '@/lib/data';
import { today } from '@/lib/format';

export default function CourierPanel({ row, courier, canDelete, onClose, onSaved }) {
  const editing = !!row;
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [f, setF] = useState(() => ({
    date: row?.[CK.date] || today(),
    tracking: row?.[CK.tracking] || '',
    amount: row?.[CK.amount] || ''
  }));
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  async function save() {
    const e = {};
    if (!f.date) e.date = 'Required';
    if (!f.amount.trim() || isNaN(parseFloat(f.amount)) || parseFloat(f.amount) < 0) e.amount = 'Enter a valid amount';
    setErrors(e);
    if (Object.keys(e).length) return setSaveError('Please fix the highlighted fields.');
    setSaveError('');
    setSaving(true);

    const data = {
      [CK.date]: f.date,
      [CK.tracking]: f.tracking.trim(),
      [CK.amount]: String(parseFloat(f.amount))
    };
    try {
      if (editing) {
        data[CK.sr] = row[CK.sr];
        await updateRecord('courier', row._id, data);
        onSaved(`Courier charge #${row[CK.sr]} updated`);
      } else {
        const sr = nextSr(courier);
        data[CK.sr] = String(sr);
        await addRecord('courier', data);
        onSaved(`Courier charge #${sr} created`);
      }
    } catch (err) {
      console.error(err);
      setSaveError('Error saving. Please try again.');
      setSaving(false);
    }
  }

  async function remove() {
    if (!confirm(`Delete courier charge #${row[CK.sr]}? This cannot be undone.`)) return;
    setSaving(true);
    try {
      await deleteRecord('courier', row, courier);
      onSaved('Courier charge deleted');
    } catch (err) {
      console.error(err);
      setSaveError('Could not delete. Please try again.');
      setSaving(false);
    }
  }

  return (
    <Panel
      title={editing ? `Edit Courier Charge #${row[CK.sr]}` : 'New Courier Charge'}
      onClose={onClose}
      footer={
        <>
          {editing && canDelete && <button className="btn bg-danger hover:bg-danger/90" onClick={remove} disabled={saving}>Delete</button>}
          <button className="btn flex-1" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        </>
      }
    >
      <div className="space-y-3">
        <Field label="Date *" error={errors.date}><input className="input" type="date" value={f.date} onChange={set('date')} /></Field>
        <Field label="Tracking No."><input className="input" value={f.tracking} onChange={set('tracking')} placeholder="e.g. 1Z999AA10123456784" autoComplete="off" /></Field>
        <Field label="Amount (₹) *" error={errors.amount}><input className="input" type="number" step="0.01" value={f.amount} onChange={set('amount')} placeholder="0.00" /></Field>
      </div>
      {saveError && <div className="mt-3 text-sm text-danger">{saveError}</div>}
    </Panel>
  );
}
