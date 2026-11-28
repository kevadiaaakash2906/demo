'use client';
import { useMemo } from 'react';
import DataTable from './DataTable';
import StatusBadge from './StatusBadge';
import Highlight from './Highlight';
import { TK } from '@/lib/keys';
import { fmtDate, fmtMoney, statusOf } from '@/lib/format';

const SEARCH = [TK.item, TK.vendor, TK.memoNo, TK.soldTo];

export const filterTrading = (rows, q) => {
  const s = q.trim().toLowerCase();
  return s ? rows.filter((r) => SEARCH.some((k) => String(r[k] || '').toLowerCase().includes(s))) : rows;
};

export default function TradingView({ rows, loading, q, onEdit }) {
  const filtered = useMemo(() => filterTrading(rows, q), [rows, q]);
  const columns = [
    { key: 'sr', label: 'Sr.', num: true, card: false, render: (r) => r[TK.sr] },
    { key: 'date', label: 'Date', render: (r) => fmtDate(r[TK.date]) },
    { key: 'item', label: 'Item', card: false, render: (r) => <strong><Highlight text={r[TK.item]} q={q} /></strong> },
    { key: 'vendor', label: 'Vendor', render: (r) => <Highlight text={r[TK.vendor]} q={q} /> },
    { key: 'purchase', label: 'Purchase $', num: true, render: (r) => '$' + fmtMoney(parseFloat(r[TK.purchasePrice]) || 0) },
    { key: 'memo', label: 'Memo No.', render: (r) => <Highlight text={r[TK.memoNo]} q={q} /> },
    { key: 'sale', label: 'Sale $', num: true, render: (r) => (parseFloat(r[TK.salePrice]) ? '$' + fmtMoney(r[TK.salePrice]) : '') },
    { key: 'sold', label: 'Sold To', render: (r) => <Highlight text={r[TK.soldTo]} q={q} /> },
    { key: 'status', label: 'Status', card: false, render: (r) => <StatusBadge status={statusOf(r, TK.paymentStatus)} /> },
    {
      key: 'pl', label: 'P/L', num: true,
      render: (r) => {
        const sale = parseFloat(r[TK.salePrice]) || 0;
        if (!sale) return '';
        const p = sale - (parseFloat(r[TK.purchasePrice]) || 0);
        return <span className={p >= 0 ? 'text-good' : 'text-danger'}>{(p >= 0 ? '+' : '-') + '$' + fmtMoney(Math.abs(p))}</span>;
      }
    }
  ];
  const card = {
    title: (r) => r[TK.item] || '—',
    subtitle: (r) => `#${r[TK.sr]} · ${r[TK.vendor] || ''} · ${fmtDate(r[TK.date])}`,
    amount: (r) => (parseFloat(r[TK.salePrice]) ? '$' + fmtMoney(r[TK.salePrice]) : '$' + fmtMoney(parseFloat(r[TK.purchasePrice]) || 0)),
    badge: (r) => <StatusBadge status={statusOf(r, TK.paymentStatus)} />
  };
  return <DataTable card={card} rows={filtered} columns={columns} loading={loading} emptyText={q ? `No trades match “${q}”` : 'No trades found'} resetKey={q} onRowClick={onEdit} />;
}
