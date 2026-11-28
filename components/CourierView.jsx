'use client';
import { useMemo } from 'react';
import DataTable from './DataTable';
import Highlight from './Highlight';
import { CK } from '@/lib/keys';
import { fmtDate, fmtMoney } from '@/lib/format';

export const filterCourier = (rows, q) => {
  const s = q.trim().toLowerCase();
  return s ? rows.filter((r) => String(r[CK.tracking] || '').toLowerCase().includes(s)) : rows;
};

export default function CourierView({ rows, loading, q, onEdit }) {
  const filtered = useMemo(() => filterCourier(rows, q), [rows, q]);
  const columns = [
    { key: 'sr', label: 'Sr.', num: true, card: false, render: (r) => r[CK.sr] },
    { key: 'date', label: 'Date', render: (r) => fmtDate(r[CK.date]) },
    { key: 'trk', label: 'Tracking No.', render: (r) => <Highlight text={r[CK.tracking]} q={q} /> },
    { key: 'amt', label: 'Amount', num: true, card: false, render: (r) => '₹' + fmtMoney(r[CK.amount]) }
  ];
  const card = {
    title: (r) => r[CK.tracking] || 'No tracking number',
    subtitle: (r) => `#${r[CK.sr]} · ${fmtDate(r[CK.date])}`,
    amount: (r) => '₹' + fmtMoney(r[CK.amount]),
    badge: () => null
  };
  return <DataTable card={card} rows={filtered} columns={columns} loading={loading} emptyText="No courier charges found" resetKey={q} onRowClick={onEdit} />;
}
