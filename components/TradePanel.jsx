'use client';
import { useMemo, useState } from 'react';
import Panel, { Tabs, Field, CalcRow, MemoBanner } from './Panel';
import Installments from './Installments';
import StatusBadge from './StatusBadge';
import { DK, TK } from '@/lib/keys';
import { addRecord, updateRecord, deleteRecord, nextSr } from '@/lib/data';
import { fmtMoney, today } from '@/lib/format';
import { aggregatedLog, memoOrders, memoTrades, num, otherMemoBill, parseLog, paymentStatus, sumPaid } from '@/lib/memo';

export default function TradePanel({ row, orders, trading, canDelete, onClose, onSaved }) {
  const editing = !!row;
  const [tab, setTab] = useState('cost');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const [f, setF] = useState(() => ({
    item: row?.[TK.item] || '',
    vendor: row?.[TK.vendor] || '',
    date: row?.[TK.date] || today(),
    purchasePrice: row?.[TK.purchasePrice] || '',
    notes: row?.[TK.notes] || '',
    memoNo: row?.[TK.memoNo] || '',
    soldTo: row?.[TK.soldTo] || '',
    salePrice: row?.[TK.salePrice] || '',
    dateSold: row?.[TK.dateSold] || ''
  }));
  const [inst, setInst] = useState(() => {
    if (!row) return [];
    const memo = row[TK.memoNo];
    return memo ? aggregatedLog(orders, trading, memo) : parseLog(row[TK.paymentLog]);
  });

  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const memo = f.memoNo.trim().toUpperCase();
  const purchase = num(f.purchasePrice);
  const sale = num(f.salePrice);
  const profit = sale ? sale - purchase : 0;
  const paid = sumPaid(inst);
  const memoBill = sale + otherMemoBill(orders, trading, memo, row?._id);
  const bill = memo ? memoBill : sale;
  const status = paymentStatus(sale ? bill : 0, paid);
  const buyers = useMemo(
    () => [...new Set([...orders.map((o) => o[DK.soldTo]), ...trading.map((t) => t[TK.soldTo])].filter(Boolean))].sort(),
    [orders, trading]
  );

  async function save() {
    const e = {};
    if (!f.item.trim()) e.item = 'Required';
    if (!f.vendor.trim()) e.vendor = 'Required';
    if (f.purchasePrice.trim() === '' || purchase < 0) e.purchasePrice = 'Enter a valid amount';
    if (paid > 0 && !sale) e.inst = 'Enter a sale price first';
    else if (sale && paid > bill) e.inst = 'Payments exceed total bill';
    setErrors(e);
    if (Object.keys(e).length) {
      setSaveError('Please fix the highlighted fields.');
      setTab(e.inst ? 'payment' : 'cost');
      return;
    }
    setSaveError('');
    setSaving(true);

    const data = {
      [TK.date]: f.date,
      [TK.item]: f.item.trim(),
      [TK.vendor]: f.vendor.trim(),
      [TK.purchasePrice]: String(purchase),
      [TK.salePrice]: sale ? String(sale) : '',
      [TK.dateSold]: f.dateSold || '',
      [TK.soldTo]: f.soldTo.trim(),
      [TK.buyerId]: row?.[TK.buyerId] || '',
      [TK.amountPaid]: String(paid),
      [TK.balanceDue]: String(memo ? memoBill - paid : sale - paid),
      [TK.paymentStatus]: status,
      [TK.paymentLog]: JSON.stringify(inst),
      [TK.notes]: f.notes.trim(),
      [TK.memoNo]: memo
    };
    try {
      if (editing) {
        data[TK.sr] = row[TK.sr];
        await updateRecord('trading', row._id, data);
        onSaved(`Trade #${row[TK.sr]} updated`);
      } else {
        const sr = nextSr(trading);
        data[TK.sr] = String(sr);
        await addRecord('trading', data);
        onSaved(`Trade #${sr} created`);
      }
    } catch (err) {
      console.error(err);
      setSaveError('Error saving. Please try again.');
      setSaving(false);
    }
  }

  async function remove() {
    if (!confirm(`Delete trade #${row[TK.sr]}? This cannot be undone.`)) return;
    setSaving(true);
    try {
      await deleteRecord('trading', row, trading);
      onSaved('Trade deleted');
    } catch (err) {
      console.error(err);
      setSaveError('Could not delete. Please try again.');
      setSaving(false);
    }
  }

  const input = (k, props = {}) => <input className="input" value={f[k]} onChange={set(k)} {...props} />;

  return (
    <Panel
      title={editing ? `Edit Trade #${row[TK.sr]}` : 'New Trade'}
      badge={<StatusBadge status={status} />}
      onClose={onClose}
      footer={
        <>
          {editing && canDelete && <button className="btn bg-danger hover:bg-danger/90" onClick={remove} disabled={saving}>Delete</button>}
          <button className="btn flex-1" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        </>
      }
    >
      <MemoBanner
        memo={memo}
        items={memoOrders(orders, memo).length + memoTrades(trading, memo).filter((t) => t._id !== row?._id).length + 1}
        bill={memoBill}
        paid={paid}
      />
      <Tabs tabs={[{ id: 'cost', label: 'Cost' }, { id: 'payment', label: 'Payment' }]} active={tab} onChange={setTab} />

      {tab === 'cost' && (
        <div className="grid grid-cols-2 gap-3">
          <Field label="Item *" error={errors.item} full>{input('item', { placeholder: 'e.g. Diamond Bracelet' })}</Field>
          <Field label="Vendor *" error={errors.vendor} full>{input('vendor', { placeholder: 'e.g. Rakesh Jewellers' })}</Field>
          <Field label="Date">{input('date', { type: 'date' })}</Field>
          <Field label="Purchase Price ($) *" error={errors.purchasePrice}>{input('purchasePrice', { type: 'number', step: '1', placeholder: '0' })}</Field>
          <Field label="Notes" full>{input('notes', { placeholder: 'Any notes…' })}</Field>
        </div>
      )}

      {tab === 'payment' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Memo No.">{input('memoNo', { placeholder: 'e.g. MEMO-014' })}</Field>
            <Field label="Sold To (Buyer)">
              <input className="input" list="buyers-list-t" value={f.soldTo} onChange={set('soldTo')} placeholder="e.g. Priya Shah" autoComplete="off" />
              <datalist id="buyers-list-t">{buyers.map((b) => <option key={b} value={b} />)}</datalist>
            </Field>
            <Field label="Sale Price ($)">{input('salePrice', { type: 'number', step: '1', placeholder: '0' })}</Field>
            <Field label="Date Sold">{input('dateSold', { type: 'date' })}</Field>
          </div>
          <Installments items={inst} onChange={setInst} bill={sale ? bill : 0} error={errors.inst} />
          <div className="rounded-lg bg-surface-1 p-3">
            <CalcRow
              label="Profit / Loss"
              value={sale ? (profit >= 0 ? '+' : '-') + '$' + fmtMoney(Math.abs(profit)) : '—'}
              valueClass={sale ? (profit >= 0 ? 'text-good' : 'text-danger') : ''}
            />
            <CalcRow label="Amount Paid" value={'$' + fmtMoney(paid)} />
            <CalcRow label="Balance Due" value={sale ? '$' + fmtMoney(bill - paid) : '—'} />
            <CalcRow label="Payment Status" value={status} />
          </div>
        </div>
      )}
      {saveError && <div className="mt-3 text-sm text-danger">{saveError}</div>}
    </Panel>
  );
}
