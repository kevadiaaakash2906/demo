'use client';
import { useMemo, useState } from 'react';
import DataTable from './DataTable';
import Highlight from './Highlight';
import { EK } from '@/lib/keys';
import { fmtDate, fmtMoney } from '@/lib/format';

const SEARCH = [EK.category, EK.description, EK.seller];
const CATEGORIES = ['Travel', 'Food', 'Accommodation', 'Marketing', 'Office', 'Shipping', 'Misc'];

export const filterExpenses = (rows, q, category = '') => {
  const s = q.trim().toLowerCase();
  return rows.filter((r) => {
    if (category && r[EK.category] !== category) return false;
    return !s || SEARCH.some((k) => String(r[k] || '').toLowerCase().includes(s));
  });
};

export default function ExpensesView({ rows, loading, q, onEdit }) {
  const [category, setCategory] = useState('');
  const filtered = useMemo(() => filterExpenses(rows, q, category), [rows, q, category]);
  const columns = [
    { key: 'sr', label: 'Sr.', num: true, card: false, render: (r) => r[EK.sr] },
    { key: 'date', label: 'Date', render: (r) => fmtDate(r[EK.date]) },
    { key: 'cat', label: 'Category', render: (r) => <Highlight text={r[EK.category]} q={q} /> },
    { key: 'desc', label: 'Description', render: (r) => <Highlight text={r[EK.description]} q={q} /> },
    { key: 'amt', label: 'Amount', num: true, card: false, render: (r) => '$' + fmtMoney(r[EK.amount]) }
  ];
  const card = {
    title: (r) => r[EK.description] || r[EK.category] || '—',
    subtitle: (r) => `#${r[EK.sr]} · ${r[EK.category] || ''} · ${fmtDate(r[EK.date])}`,
    amount: (r) => '$' + fmtMoney(r[EK.amount]),
    badge: (r) => (
      r[EK.reimbursed] === true || r[EK.reimbursed] === 'true'
        ? <span className="rounded-full bg-good-soft px-2 py-0.5 text-[11px] text-good">Reimbursed</span>
        : <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] text-muted">Pending</span>
    )
  };

  return (
    <div className="space-y-3">
      <select value={category} onChange={(e) => setCategory(e.target.value)} className="pill">
        <option value="">All Categories</option>
        {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
      </select>
      <DataTable card={card} rows={filtered} columns={columns} loading={loading} emptyText="No expenses found" resetKey={q + category} onRowClick={onEdit} />
    </div>
  );
}
