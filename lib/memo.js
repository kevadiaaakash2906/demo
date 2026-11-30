// A "memo" groups several orders/trades sold together on one bill.
import { DK, TK } from './keys';
import { updateRecord } from './data';

export const parseLog = (v) => {
  try { const a = JSON.parse(v || '[]'); return Array.isArray(a) ? a : []; } catch { return []; }
};
export const sumPaid = (log) => log.reduce((s, i) => s + (parseFloat(i.amount) || 0), 0);
export const num = (v) => parseFloat(v) || 0;

export const memoOrders = (orders, memo) => (memo ? orders.filter((o) => o[DK.memoNo] === memo) : []);
export const memoTrades = (trades, memo) => (memo ? trades.filter((t) => t[TK.memoNo] === memo) : []);

export function memoBuyer(orders, trades, memo) {
  const names = [...memoOrders(orders, memo).map((o) => o[DK.soldTo]), ...memoTrades(trades, memo).map((t) => t[TK.soldTo])].filter(Boolean);
  const counts = {};
  let top = '';
  let max = 0;
  names.forEach((n) => { counts[n] = (counts[n] || 0) + 1; if (counts[n] > max) { max = counts[n]; top = n; } });
  return top;
}

// Every payment recorded against any item of the memo (duplicates removed).
export function aggregatedLog(orders, trades, memo) {
  const seen = new Set();
  const out = [];
  const add = (log) => log.forEach((p) => {
    const key = `${p.amount || '0'}|${p.date || ''}`;
    if (!seen.has(key)) { seen.add(key); out.push(p); }
  });
  memoOrders(orders, memo).forEach((o) => add(parseLog(o[DK.paymentLog])));
  memoTrades(trades, memo).forEach((t) => add(parseLog(t[TK.paymentLog])));
  return out.sort((a, b) => new Date(a.date || 0) - new Date(b.date || 0));
}

// Sale prices of the OTHER items on the same memo (the one being edited is excluded).
export function otherMemoBill(orders, trades, memo, excludeId) {
  if (!memo) return 0;
  return (
    memoOrders(orders, memo).filter((o) => o._id !== excludeId).reduce((s, o) => s + num(o[DK.salePrice]), 0) +
    memoTrades(trades, memo).filter((t) => t._id !== excludeId).reduce((s, t) => s + num(t[TK.salePrice]), 0)
  );
}

export function paymentStatus(bill, paid) {
  if (!bill) return 'Not Sold';
  if (paid >= bill) return 'Paid';
  if (paid > 0) return 'Partial';
  return 'Unpaid';
}

// After one item's payments change, copy the memo's payment list and status to the other items.
export async function syncMemoPayments({ orders, trades, memo, log, sourceId, bill }) {
  if (!memo) return;
  const status = paymentStatus(bill, sumPaid(log));
  const patch = (K) => ({
    [K.paymentStatus]: status,
    [K.paymentLog]: JSON.stringify(log),
    [K.amountPaid]: '',
    [K.balanceDue]: ''
  });
  for (const o of memoOrders(orders, memo)) {
    if (o._id !== sourceId) await updateRecord('orders', o._id, patch(DK), o);
  }
  for (const t of memoTrades(trades, memo)) {
    if (t._id !== sourceId) await updateRecord('trading', t._id, patch(TK), t);
  }
}
