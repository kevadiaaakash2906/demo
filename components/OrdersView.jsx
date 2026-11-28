'use client';
import { useMemo, useState } from 'react';
import DataTable from './DataTable';
import StatusBadge from './StatusBadge';
import Highlight from './Highlight';
import { DK } from '@/lib/keys';
import { fmtDate, fmtMoney, orderSubTotal, orderUsd, statusOf } from '@/lib/format';

export const ORDER_SEARCH_KEYS = [DK.customer, DK.style, DK.jewelryType, DK.diamondShape, DK.memoNo, DK.soldTo];

export default function OrdersView({ rows, loading, q, goldRate, onEdit }) {
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState({ col: 'sr', desc: false });

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    let out = rows.filter((r) => {
      if (status && statusOf(r, DK.paymentStatus) !== status) return false;
      if (!s) return true;
      return ORDER_SEARCH_KEYS.some((k) => String(r[k] || '').toLowerCase().includes(s));
    });
    const key = sort.col === 'sr' ? DK.sr : DK.inCt;
    out = [...out].sort((a, b) => {
      const d = (parseFloat(a[key]) || 0) - (parseFloat(b[key]) || 0);
      return sort.desc ? -d : d;
    });
    return out;
  }, [rows, q, status, sort]);

  const toggleSort = (col) =>
    setSort((s) => (s.col === col ? { col, desc: !s.desc } : { col, desc: false }));
  const icon = (col) => (sort.col === col ? (sort.desc ? '↓' : '↑') : '↕');

  const columns = [
    { key: 'sr', label: 'Sr.', num: true, card: false, onSort: () => toggleSort('sr'), sortIcon: icon('sr'), render: (r) => r[DK.sr] },
    { key: 'cust', label: 'Customer', render: (r) => <Highlight text={r[DK.customer]} q={q} /> },
    { key: 'style', label: 'Style No.', card: false, render: (r) => <strong><Highlight text={r[DK.style]} q={q} /></strong> },
    { key: 'type', label: 'Jewelry Type', render: (r) => r[DK.jewelryType] || '' },
    { key: 'shape', label: 'Diamond Shape', render: (r) => r[DK.diamondShape] || '' },
    { key: 'date', label: 'Date', render: (r) => fmtDate(r[DK.date]) },
    { key: 'gross', label: 'Gross Wt', num: true, render: (r) => r[DK.grossWt] || '' },
    { key: 'net', label: 'Net Wt', num: true, render: (r) => r[DK.netWt] || '' },
    { key: 'ct', label: 'Carat', num: true, onSort: () => toggleSort('ct'), sortIcon: icon('ct'), render: (r) => r[DK.inCt] || '' },
    {
      key: 'sub', label: 'Sub Total', num: true,
      render: (r) => { const v = orderSubTotal(r, goldRate); return v ? '₹' + Math.round(v).toLocaleString('en-IN') : ''; }
    },
    { key: 'usd', label: '$', num: true, render: (r) => { const v = orderUsd(r, goldRate); return v ? '$' + v.toFixed(2) : ''; } },
    { key: 'memo', label: 'Memo No.', render: (r) => <Highlight text={r[DK.memoNo]} q={q} /> },
    { key: 'sold', label: 'Sold To', render: (r) => <Highlight text={r[DK.soldTo]} q={q} /> },
    { key: 'price', label: 'Sale Price', num: true, render: (r) => (r[DK.salePrice] ? '$' + fmtMoney(r[DK.salePrice]) : '') },
    { key: 'status', label: 'Status', card: false, render: (r) => <StatusBadge status={statusOf(r, DK.paymentStatus)} /> }
  ];

  const card = {
    title: (r) => r[DK.style] || '—',
    subtitle: (r) => `#${r[DK.sr]} · ${r[DK.customer] || ''} · ${fmtDate(r[DK.date])}`,
    amount: (r) => (r[DK.salePrice] ? '$' + fmtMoney(r[DK.salePrice]) : (() => { const v = orderSubTotal(r, goldRate); return v ? '₹' + Math.round(v).toLocaleString('en-IN') : ''; })()),
    badge: (r) => <StatusBadge status={statusOf(r, DK.paymentStatus)} />
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="pill">
          <option value="">All Status</option>
          <option>Not Sold</option>
          <option>Unpaid</option>
          <option>Partial</option>
          <option>Paid</option>
        </select>
        {status && <button className="btn btn-secondary" onClick={() => setStatus('')}>Clear</button>}
      </div>
      <DataTable card={card} rows={filtered} columns={columns} loading={loading} emptyText={q ? `No orders match “${q}”` : 'No orders found'} resetKey={q + status} onRowClick={onEdit} />
    </div>
  );
}

export function filterCount(rows, q, status = '') {
  const s = q.trim().toLowerCase();
  return rows.filter((r) => {
    if (status && statusOf(r, DK.paymentStatus) !== status) return false;
    return !s || ORDER_SEARCH_KEYS.some((k) => String(r[k] || '').toLowerCase().includes(s));
  }).length;
}
