// Numbers shown on the summary cards at the top of each tab.
import { DK, TK, EK, CK, APP_CONFIG } from './keys';
import { orderSubTotal, statusOf, fmtDate } from './format';
import { aggregatedLog, num, parseLog, sumPaid } from './memo';

const sum = (rows, fn) => rows.reduce((s, r) => s + fn(r), 0);
const n0 = (v) => Math.round(v).toLocaleString('en-IN');
const money = (v) => '$' + n0(v);
const rupee = (v) => '₹' + n0(v);
const pl = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const pct = (a, b) => (b > 0 ? Math.round((a / b) * 100) : 0);

// 'YYYY-MM' for this month (offset 0) or an earlier/later one, using local time.
function monthKey(offset = 0) {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
const inMonth = (value, key) => String(value || '').startsWith(key);

// Money billed, collected and still to receive. Items on the same memo are billed together.
function receivables(orders, trading) {
  const groups = {};
  const memos = new Set();
  const add = (memo, id, sale, log) => {
    if (memo) memos.add(memo);
    if (!sale) return;
    const key = memo || id;
    groups[key] = groups[key] || { bill: 0, log };
    groups[key].bill += sale;
  };
  orders.forEach((o) => add(o[DK.memoNo], o._id, num(o[DK.salePrice]), parseLog(o[DK.paymentLog])));
  trading.forEach((t) => add(t[TK.memoNo], t._id, num(t[TK.salePrice]), parseLog(t[TK.paymentLog])));
  memos.forEach((m) => { if (groups[m]) groups[m].log = aggregatedLog(orders, trading, m); });

  let billed = 0, collected = 0, out = 0;
  Object.values(groups).forEach((g) => {
    const paid = sumPaid(g.log);
    billed += g.bill;
    collected += Math.min(paid, g.bill);
    out += Math.max(0, g.bill - paid);
  });
  return { billed, collected, out };
}

const STATUS_COLORS = { 'Not Sold': '#9AA0A6', Unpaid: '#EA4335', Partial: '#F9AB00', Paid: '#34A853' };
function statusBar(rows, key, title) {
  const counts = { 'Not Sold': 0, Unpaid: 0, Partial: 0, Paid: 0 };
  rows.forEach((r) => { const s = statusOf(r, key); if (s in counts) counts[s] += 1; });
  return {
    title,
    format: 'int',
    segments: Object.keys(counts).map((label) => ({ label, value: counts[label], color: STATUS_COLORS[label] }))
  };
}

export function kpisFor(view, { orders, trading, expenses, courier }, goldRate) {
  const mk = monthKey(0);

  /* ---------------- Orders ---------------- */
  if (view === 'orders') {
    const unsold = orders.filter((r) => statusOf(r, DK.paymentStatus) === 'Not Sold');
    const sold = orders.length - unsold.length;
    const count = (s) => orders.filter((r) => statusOf(r, DK.paymentStatus) === s).length;
    const salesTotal = sum(orders, (r) => num(r[DK.salePrice]));
    const rec = receivables(orders, trading);
    const stockValue = sum(unsold, (r) => orderSubTotal(r, goldRate));
    const stockGold = sum(unsold, (r) => num(r[DK.netWt]));
    const monthOrders = orders.filter((r) => inMonth(r[DK.date], mk));
    const soldThisMonth = sum(orders.filter((r) => inMonth(r[DK.dateSold], mk)), (r) => num(r[DK.salePrice]));
    const onMemo = orders.filter((r) => r[DK.memoNo]).length + trading.filter((t) => t[TK.memoNo]).length;
    const memoCount = new Set([...orders.map((r) => r[DK.memoNo]), ...trading.map((t) => t[TK.memoNo])].filter(Boolean)).size;

    return {
      items: [
        { label: 'Orders', value: orders.length, format: 'int', sub: `${sold} sold · ${unsold.length} in stock` },
        { label: 'In stock', value: unsold.length, format: 'int', sub: rupee(stockValue), note: `${stockGold.toFixed(1)} g gold` },
        { label: 'Sales', value: salesTotal, format: 'usd', sub: pl(sold, 'order sold', 'orders sold'), note: sold ? `avg ${money(salesTotal / sold)}` : '' },
        { label: 'To receive', value: rec.out, format: 'usd', tone: rec.out > 0 ? 'danger' : 'good', sub: `${count('Unpaid')} unpaid · ${count('Partial')} partial`, note: 'orders & trades' },
        { label: 'Collected', value: rec.collected, format: 'usd', tone: 'good', sub: `${pct(rec.collected, rec.billed)}% of billed` },
        { label: 'Diamonds', value: sum(orders, (r) => num(r[DK.inCt])), format: 'ct', sub: `${n0(sum(orders, (r) => num(r[DK.diaQty])))} stones`, note: 'total carats' },
        { label: 'This month', value: monthOrders.length, format: 'int', sub: `${money(soldThisMonth)} sold`, note: 'new orders' },
        { label: 'Memos', value: memoCount, format: 'int', sub: pl(onMemo, 'item', 'items') + ' on memos' }
      ],
      bar: statusBar(orders, DK.paymentStatus, 'Orders by payment status')
    };
  }

  /* ---------------- Trading ---------------- */
  if (view === 'trading') {
    const soldRows = trading.filter((t) => num(t[TK.salePrice]) > 0);
    const stock = trading.filter((t) => !(num(t[TK.salePrice]) > 0));
    const purchases = sum(trading, (t) => num(t[TK.purchasePrice]));
    const sales = sum(soldRows, (t) => num(t[TK.salePrice]));
    const soldCost = sum(soldRows, (t) => num(t[TK.purchasePrice]));
    const profit = sales - soldCost;
    const best = soldRows.reduce((b, t) => {
      const p = num(t[TK.salePrice]) - num(t[TK.purchasePrice]);
      return !b || p > b.p ? { p, t } : b;
    }, null);
    const vendors = {};
    trading.forEach((t) => { const v = String(t[TK.vendor] || '').trim(); if (v) vendors[v] = (vendors[v] || 0) + num(t[TK.purchasePrice]); });
    const topVendor = Object.keys(vendors).sort((a, b) => vendors[b] - vendors[a])[0];
    const monthTrades = trading.filter((t) => inMonth(t[TK.date], mk));

    return {
      items: [
        { label: 'Trades', value: trading.length, format: 'int', sub: `${soldRows.length} sold · ${stock.length} in stock` },
        { label: 'Purchased', value: purchases, format: 'usd', sub: trading.length ? `avg ${money(purchases / trading.length)}` : '' },
        { label: 'Sales', value: sales, format: 'usd', sub: `${soldRows.length} sold`, note: soldRows.length ? `avg ${money(sales / soldRows.length)}` : '' },
        { label: 'Profit', value: profit, format: 'usd', tone: profit >= 0 ? 'good' : 'danger', sub: `${pct(profit, sales)}% margin`, note: 'on sold items' },
        { label: 'In stock', value: stock.length, format: 'int', sub: `${money(sum(stock, (t) => num(t[TK.purchasePrice])))} at cost` },
        { label: 'Best trade', value: best ? best.p : 0, format: 'usd', tone: 'good', sub: best ? String(best.t[TK.item] || '') : 'no sales yet' },
        { label: 'Vendors', value: Object.keys(vendors).length, format: 'int', sub: topVendor ? `top: ${topVendor}` : '' },
        { label: 'This month', value: monthTrades.length, format: 'int', sub: `${money(sum(monthTrades, (t) => num(t[TK.purchasePrice])))} purchased`, note: 'new trades' }
      ],
      bar: statusBar(trading, TK.paymentStatus, 'Trades by payment status')
    };
  }

  /* ---------------- Expenses ---------------- */
  if (view === 'expenses') {
    const isBack = (e) => e[EK.reimbursed] === true || e[EK.reimbursed] === 'true';
    const reimbursed = expenses.filter(isBack);
    const pending = expenses.filter((e) => !isBack(e));
    const total = sum(expenses, (e) => num(e[EK.amount]));
    const back = sum(reimbursed, (e) => num(e[EK.amount]));
    const monthRows = expenses.filter((e) => inMonth(e[EK.date], mk));
    const byCat = {};
    expenses.forEach((e) => { const c = e[EK.category] || 'Other'; byCat[c] = (byCat[c] || 0) + num(e[EK.amount]); });
    const cats = Object.keys(byCat).sort((a, b) => byCat[b] - byCat[a]);
    const biggest = expenses.reduce((b, e) => (!b || num(e[EK.amount]) > num(b[EK.amount]) ? e : b), null);
    const palette = ['#1A73E8', '#34A853', '#F9AB00', '#EA4335', '#9334E6', '#9AA0A6'];
    const top5 = cats.slice(0, 5).map((label, i) => ({ label, value: byCat[label], color: palette[i] }));
    const rest = cats.slice(5).reduce((s, c) => s + byCat[c], 0);
    if (rest > 0) top5.push({ label: 'Other', value: rest, color: palette[5] });

    return {
      items: [
        { label: 'Entries', value: expenses.length, format: 'int', sub: expenses.length ? `avg ${money(total / expenses.length)}` : '' },
        { label: 'Total', value: total, format: 'usd', sub: `${money(sum(monthRows, (e) => num(e[EK.amount])))} this month` },
        { label: 'Reimbursed', value: back, format: 'usd', tone: 'good', sub: pl(reimbursed.length, 'entry', 'entries') },
        { label: 'Pending', value: total - back, format: 'usd', tone: total - back > 0 ? 'danger' : 'good', sub: pl(pending.length, 'entry', 'entries') },
        { label: 'Top category', value: cats.length ? byCat[cats[0]] : 0, format: 'usd', sub: cats[0] || '—', note: cats.length ? `${pct(byCat[cats[0]], total)}% of spend` : '' },
        { label: 'This month', value: sum(monthRows, (e) => num(e[EK.amount])), format: 'usd', sub: pl(monthRows.length, 'entry', 'entries') },
        { label: 'Biggest', value: biggest ? num(biggest[EK.amount]) : 0, format: 'usd', sub: biggest ? String(biggest[EK.description] || biggest[EK.category] || '') : '' },
        { label: 'Categories', value: cats.length, format: 'int', sub: 'in use' }
      ],
      bar: { title: 'Spend by category', format: 'usd', segments: top5 }
    };
  }

  /* ---------------- Courier ---------------- */
  const total = sum(courier, (c) => num(c[CK.amount]));
  const monthRows = courier.filter((c) => inMonth(c[CK.date], mk));
  const prevRows = courier.filter((c) => inMonth(c[CK.date], monthKey(-1)));
  const monthTotal = sum(monthRows, (c) => num(c[CK.amount]));
  const prevTotal = sum(prevRows, (c) => num(c[CK.amount]));
  const tracked = courier.filter((c) => String(c[CK.tracking] || '').trim()).length;
  const highest = courier.reduce((b, c) => (!b || num(c[CK.amount]) > num(b[CK.amount]) ? c : b), null);
  const last = courier.reduce((b, c) => (!b || String(c[CK.date] || '') > String(b[CK.date] || '') ? c : b), null);
  const daysSince = last && last[CK.date] ? Math.max(0, Math.floor((Date.now() - new Date(last[CK.date]).getTime()) / 86400000)) : 0;
  const delta = prevTotal > 0 ? Math.round(((monthTotal - prevTotal) / prevTotal) * 100) : null;

  return {
    items: [
      { label: 'Charges', value: courier.length, format: 'int', sub: `${tracked} tracked` },
      { label: 'Total', value: total, format: 'inr', sub: `≈ ${money(total / APP_CONFIG.usdRate)}` },
      {
        label: 'This month', value: monthTotal, format: 'inr', sub: pl(monthRows.length, 'charge', 'charges'),
        note: delta === null ? 'no charges last month' : `${delta >= 0 ? '▲' : '▼'} ${Math.abs(delta)}% vs last month`
      },
      { label: 'Last month', value: prevTotal, format: 'inr', sub: pl(prevRows.length, 'charge', 'charges') },
      { label: 'Average', value: courier.length ? total / courier.length : 0, format: 'inr', sub: 'per charge' },
      { label: 'Highest', value: highest ? num(highest[CK.amount]) : 0, format: 'inr', sub: highest ? fmtDate(highest[CK.date]) : '' },
      { label: 'Days since last', value: daysSince, format: 'int', sub: last ? fmtDate(last[CK.date]) : 'no charges yet' },
      { label: 'No tracking no.', value: courier.length - tracked, format: 'int', tone: courier.length - tracked > 0 ? 'danger' : 'good', sub: 'charges to fill in' }
    ],
    bar: null
  };
}
