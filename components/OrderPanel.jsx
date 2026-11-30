'use client';
import { useMemo, useState } from 'react';
import Panel, { Tabs, Field, CalcRow, MemoBanner } from './Panel';
import Installments from './Installments';
import StatusBadge from './StatusBadge';
import { DK, TK, APP_CONFIG, JEWELRY_TYPES, DIAMOND_SHAPES, shapeBase } from '@/lib/keys';
import { addRecord, updateRecord, deleteRecord, nextSr } from '@/lib/data';
import { computeOrder, fmtMoney, today } from '@/lib/format';
import {
  aggregatedLog, memoBuyer, memoOrders, memoTrades, num, otherMemoBill,
  parseLog, paymentStatus, sumPaid, syncMemoPayments
} from '@/lib/memo';

export default function OrderPanel({ row, orders, trading, goldRate, canDelete, onClose, onSaved }) {
  const editing = !!row;
  const [tab, setTab] = useState('cost');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  // The gold rate is fixed while the form is open: an old order keeps its own saved rate.
  const [rate] = useState(() => (editing && parseFloat(row['Gold Rate']) > 0 ? parseFloat(row['Gold Rate']) : goldRate));

  const [f, setF] = useState(() => {
    const memo = row?.[DK.memoNo] || '';
    return {
      customer: row?.[DK.customer] || '',
      style: row?.[DK.style] || '',
      jewelryType: row?.[DK.jewelryType] || '',
      diamondShape: row?.[DK.diamondShape] || '',
      date: row?.[DK.date] || today(),
      grossWt: row?.[DK.grossWt] || '',
      netWt: row?.[DK.netWt] || '',
      diaQty: row?.[DK.diaQty] || '',
      inCt: row?.[DK.inCt] || '',
      colourStone: row?.[DK.colourStone] || '',
      multiplier: row?.[DK.multiplier] || String(APP_CONFIG.defaultMultiplier),
      diamAmount: row?.[DK.diamAmount] || '',
      lCharges: row?.[DK.lCharges] || String(APP_CONFIG.defaultLabor),
      flatLabor: row?._flatLabor === true || row?._flatLabor === 'true',
      memoNo: memo,
      soldTo: row?.[DK.soldTo] || (memo ? memoBuyer(orders, trading, memo) : ''),
      salePrice: row?.[DK.salePrice] || '',
      dateSold: row?.[DK.dateSold] || ''
    };
  });
  const [inst, setInst] = useState(() => {
    if (!row) return [];
    const memo = row[DK.memoNo];
    return memo ? aggregatedLog(orders, trading, memo) : parseLog(row[DK.paymentLog]);
  });

  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const memo = f.memoNo.trim().toUpperCase();
  const calc = computeOrder({ ...f, goldRate: rate });
  const salePrice = num(f.salePrice);
  const paid = sumPaid(inst);
  const memoBill = salePrice + otherMemoBill(orders, trading, memo, row?._id);
  const bill = memo ? memoBill : salePrice;
  const status = paymentStatus(salePrice ? bill : 0, paid);
  const buyers = useMemo(
    () => [...new Set([...orders.map((o) => o[DK.soldTo]), ...trading.map((t) => t[TK.soldTo])].filter(Boolean))].sort(),
    [orders, trading]
  );

  const base = shapeBase(f.diamondShape);
  const money = (v) => (v ? '₹' + Math.round(v).toLocaleString('en-IN') : '—');

  async function save() {
    const e = {};
    if (!f.customer.trim()) e.customer = 'Required';
    if (!f.style.trim()) e.style = 'Required';
    if (!String(f.netWt).trim()) e.netWt = 'Required';
    if (num(f.grossWt) && num(f.netWt) > num(f.grossWt)) e.netWt = 'Net Wt cannot exceed Gross Wt';
    if (salePrice && paid > bill) e.inst = 'Payments exceed total bill';
    setErrors(e);
    if (Object.keys(e).length) {
      setSaveError('Please fix the highlighted fields.');
      setTab(e.inst ? 'payment' : 'cost');
      return;
    }
    setSaveError('');
    setSaving(true);

    const data = {
      [DK.customer]: f.customer.trim().toUpperCase(),
      [DK.style]: f.style.trim().toUpperCase(),
      [DK.jewelryType]: f.jewelryType,
      [DK.diamondShape]: f.diamondShape,
      [DK.date]: f.date,
      [DK.grossWt]: f.grossWt || '',
      [DK.netWt]: f.netWt,
      [DK.diaQty]: f.diaQty || '',
      [DK.inCt]: f.inCt || '',
      [DK.colourStone]: f.colourStone || '',
      [DK.multiplier]: String(calc.mult),
      [DK.pgWt]: calc.pgWt.toFixed(3),
      [DK.goldAmt]: String(Math.round(calc.goldAmt)),
      [DK.diamAmount]: calc.diam ? String(calc.diam) : '',
      [DK.lCharges]: String(calc.lCharge),
      [DK.laborAmt]: String(Math.round(calc.laborAmt)),
      [DK.subTotal]: String(Math.round(calc.subTotal)),
      [DK.usd]: calc.usd.toFixed(2),
      'Gold Rate': String(rate),
      [DK.memoNo]: memo,
      [DK.soldTo]: f.soldTo.trim(),
      [DK.buyerId]: row?.[DK.buyerId] || '',
      [DK.salePrice]: salePrice ? String(salePrice) : '',
      [DK.dateSold]: f.dateSold || '',
      [DK.amountPaid]: String(paid),
      [DK.balanceDue]: String(memo ? memoBill - paid : salePrice - paid),
      [DK.paymentStatus]: status,
      [DK.paymentLog]: JSON.stringify(inst),
      _flatLabor: !!f.flatLabor
    };

    try {
      if (editing) {
        data[DK.sr] = row[DK.sr];
        await updateRecord('orders', row._id, data);
        await syncMemoPayments({ orders, trades: trading, memo, log: inst, sourceId: row._id, bill: memoBill });
        // Same style number => keep jewelry type and diamond shape the same everywhere.
        if (data[DK.style]) {
          for (const o of orders) {
            if (o._id === row._id || o[DK.style] !== data[DK.style]) continue;
            const patch = {};
            if (data[DK.jewelryType] && o[DK.jewelryType] !== data[DK.jewelryType]) patch[DK.jewelryType] = data[DK.jewelryType];
            if (data[DK.diamondShape] && o[DK.diamondShape] !== data[DK.diamondShape]) patch[DK.diamondShape] = data[DK.diamondShape];
            if (Object.keys(patch).length) await updateRecord('orders', o._id, patch, o);
          }
        }
        onSaved(`Order #${row[DK.sr]} updated`);
      } else {
        const sr = nextSr(orders);
        data[DK.sr] = String(sr);
        await addRecord('orders', data);
        onSaved(`Order #${sr} created`);
      }
    } catch (err) {
      console.error(err);
      setSaveError('Error saving. Please try again.');
      setSaving(false);
    }
  }

  async function remove() {
    if (!confirm(`Delete order #${row[DK.sr]}? This cannot be undone.`)) return;
    setSaving(true);
    try {
      await deleteRecord('orders', row, orders);
      onSaved('Order deleted');
    } catch (err) {
      console.error(err);
      setSaveError('Could not delete. Please try again.');
      setSaving(false);
    }
  }

  const input = (k, props = {}) => <input className="input" value={f[k]} onChange={set(k)} {...props} />;

  return (
    <Panel
      title={editing ? `Edit Order #${row[DK.sr]}` : 'New Order'}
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
        items={memoOrders(orders, memo).filter((o) => o._id !== row?._id).length + memoTrades(trading, memo).length + 1}
        bill={memoBill}
        paid={paid}
      />
      <Tabs tabs={[{ id: 'cost', label: 'Cost' }, { id: 'payment', label: 'Payment' }]} active={tab} onChange={setTab} />

      {tab === 'cost' && (
        <div className="grid grid-cols-2 gap-3">
          <Field label="Customer *" error={errors.customer}>{input('customer', { placeholder: 'e.g. HET' })}</Field>
          <Field label="Style No. *" error={errors.style}>{input('style', { placeholder: 'e.g. SLER-0079 I' })}</Field>
          <Field label="Jewelry Type">
            <select className="input" value={f.jewelryType} onChange={set('jewelryType')}>
              <option value="">Select type…</option>
              {JEWELRY_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Diamond Shape">
            <div className="grid grid-cols-2 gap-1">
              <select
                className="input"
                value={base}
                onChange={(e) => setF((s) => ({ ...s, diamondShape: e.target.value ? DIAMOND_SHAPES[e.target.value][0].value : '' }))}
              >
                <option value="">Shape…</option>
                {Object.keys(DIAMOND_SHAPES).map((b) => <option key={b}>{b}</option>)}
              </select>
              <select className="input" value={f.diamondShape} onChange={set('diamondShape')} disabled={!base}>
                {base ? DIAMOND_SHAPES[base].map((v) => <option key={v.value} value={v.value}>{v.label}</option>) : <option value="">—</option>}
              </select>
            </div>
          </Field>
          <Field label="Date">{input('date', { type: 'date' })}</Field>
          <Field label="Gross Wt (g)">{input('grossWt', { type: 'number', step: '0.001', placeholder: '0.000' })}</Field>
          <Field label="Net Wt (g) *" error={errors.netWt}>{input('netWt', { type: 'number', step: '0.001', placeholder: '0.000' })}</Field>
          <Field label="Multiplier">{input('multiplier', { type: 'number', step: '0.001' })}</Field>
          <Field label="Dia Qty">{input('diaQty', { type: 'number', step: '1', placeholder: '0' })}</Field>
          <Field label="IN CT">{input('inCt', { type: 'number', step: '0.01', placeholder: '0.00' })}</Field>
          <Field label="Colour Stone">{input('colourStone', { type: 'number', step: '1', placeholder: '0' })}</Field>
          <Field label="Diamond Amount (₹)">{input('diamAmount', { type: 'number', step: '1', placeholder: '0' })}</Field>
          <Field label="L Charges (₹/g)">{input('lCharges', { type: 'number', step: '1' })}</Field>
          <label className="col-span-2 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={f.flatLabor} onChange={set('flatLabor')} className="h-4 w-4" />
            Flat labor — fixed amount (don’t multiply by weight)
          </label>

          <div className="col-span-2 mt-2 rounded-lg bg-surface-1 p-3">
            <CalcRow label="Pg Wt" value={calc.pgWt ? calc.pgWt.toFixed(3) + ' g' : '—'} />
            <CalcRow label="Gold Amount" value={money(calc.goldAmt)} />
            <CalcRow label="Labor Amount" value={money(calc.laborAmt)} />
            <CalcRow label="Sub Total" value={money(calc.subTotal)} />
            <CalcRow label="USD ($)" value={calc.usd ? '$' + calc.usd.toFixed(2) : '—'} />
            <div className="mt-1 text-right text-xs text-muted">
              {editing ? 'Using stored rate' : 'Using current rate'}: ₹{rate.toLocaleString('en-IN')}/g
            </div>
          </div>
        </div>
      )}

      {tab === 'payment' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Memo No.">{input('memoNo', { placeholder: 'e.g. MEMO-014' })}</Field>
            <Field label="Sold To (Buyer)">
              <input className="input" list="buyers-list" value={f.soldTo} onChange={set('soldTo')} placeholder="e.g. Priya Shah" autoComplete="off" />
              <datalist id="buyers-list">{buyers.map((b) => <option key={b} value={b} />)}</datalist>
            </Field>
            <Field label="Sale Price ($)">{input('salePrice', { type: 'number', step: '1', placeholder: '0' })}</Field>
            <Field label="Date Sold">{input('dateSold', { type: 'date' })}</Field>
          </div>
          <Installments items={inst} onChange={setInst} bill={salePrice ? bill : 0} error={errors.inst} />
          <div className="rounded-lg bg-surface-1 p-3">
            <CalcRow label="Amount Paid" value={'$' + fmtMoney(paid)} />
            <CalcRow label="Balance Due" value={salePrice ? '$' + fmtMoney(bill - paid) : '—'} />
            <div className="row-calc">
              <span className="text-muted">Payment Status</span>
              <StatusBadge status={status} />
            </div>
          </div>
        </div>
      )}
      {saveError && <div className="mt-3 text-sm text-danger">{saveError}</div>}
    </Panel>
  );
}
