// Numbers shown on the summary cards at the top of each tab.
import { DK, TK, EK, CK } from './keys';
import { orderSubTotal, statusOf } from './format';
import { aggregatedLog, num, parseLog, sumPaid } from './memo';

const sum = (rows, fn) => rows.reduce((s, r) => s + fn(r), 0);

// Money still to be received. Items on the same memo are billed together.
function outstanding(orders, trading) {
  const bills = {};
  const add = (key, sale, log) => {
    if (!sale) return;
    bills[key] = bills[key] || { bill: 0, log };
    bills[key].bill += sale;
  };
  const memos = new Set();
  orders.forEach((o) => {
    const memo = o[DK.memoNo];
    if (memo) memos.add(memo);
    add(memo || o._id, num(o[DK.salePrice]), parseLog(o[DK.paymentLog]));
  });
  trading.forEach((t) => {
    const memo = t[TK.memoNo];
    if (memo) memos.add(memo);
    add(memo || t._id, num(t[TK.salePrice]), parseLog(t[TK.paymentLog]));
  });
  memos.forEach((m) => { if (bills[m]) bills[m].log = aggregatedLog(orders, trading, m); });
  return Object.values(bills).reduce((s, b) => s + Math.max(0, b.bill - sumPaid(b.log)), 0);
}

export function kpisFor(view, { orders, trading, expenses, courier }, goldRate) {
  if (view === 'orders') {
    const unsold = orders.filter((r) => statusOf(r, DK.paymentStatus) === 'Not Sold');
    const sold = orders.length - unsold.length;
    const stockValue = sum(unsold, (r) => orderSubTotal(r, goldRate));
    const out = outstanding(orders, trading);
    return [
      { label: 'Orders', value: orders.length, format: 'int', sub: `${sold} sold` },
      { label: 'In stock', value: unsold.length, format: 'int', sub: '₹' + Math.round(stockValue).toLocaleString('en-IN') },
      { label: 'Sales', value: sum(orders, (r) => num(r[DK.salePrice])), format: 'usd', sub: `${sold} orders` },
      { label: 'To receive', value: out, format: 'usd', tone: out > 0 ? 'danger' : 'good', sub: 'unpaid balance' }
    ];
  }
  if (view === 'trading') {
    const soldRows = trading.filter((t) => num(t[TK.salePrice]) > 0);
    const profit = sum(soldRows, (t) => num(t[TK.salePrice]) - num(t[TK.purchasePrice]));
    return [
      { label: 'Trades', value: trading.length, format: 'int', sub: `${soldRows.length} sold` },
      { label: 'Purchased', value: sum(trading, (t) => num(t[TK.purchasePrice])), format: 'usd' },
      { label: 'Sales', value: sum(soldRows, (t) => num(t[TK.salePrice])), format: 'usd' },
      { label: 'Profit', value: profit, format: 'usd', tone: profit >= 0 ? 'good' : 'danger', sub: 'on sold items' }
    ];
  }
  if (view === 'expenses') {
    const reimbursed = expenses.filter((e) => e[EK.reimbursed] === true || e[EK.reimbursed] === 'true');
    const total = sum(expenses, (e) => num(e[EK.amount]));
    const back = sum(reimbursed, (e) => num(e[EK.amount]));
    return [
      { label: 'Entries', value: expenses.length, format: 'int' },
      { label: 'Total', value: total, format: 'usd' },
      { label: 'Reimbursed', value: back, format: 'usd', tone: 'good' },
      { label: 'Pending', value: total - back, format: 'usd', tone: total - back > 0 ? 'danger' : 'good' }
    ];
  }
  const month = new Date().toISOString().slice(0, 7);
  const total = sum(courier, (c) => num(c[CK.amount]));
  return [
    { label: 'Charges', value: courier.length, format: 'int' },
    { label: 'Total', value: total, format: 'inr' },
    { label: 'This month', value: sum(courier.filter((c) => String(c[CK.date] || '').startsWith(month)), (c) => num(c[CK.amount])), format: 'inr' },
    { label: 'Average', value: courier.length ? total / courier.length : 0, format: 'inr' }
  ];
}
