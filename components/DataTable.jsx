'use client';
import { useEffect, useState } from 'react';
import Pagination from './Pagination';
import { APP_CONFIG } from '@/lib/keys';

// One reusable table: columns = [{ key, label, num, render(row) }]
export default function DataTable({ rows, columns, loading, emptyText, resetKey, onRowClick }) {
  const [page, setPage] = useState(1);
  const size = APP_CONFIG.pageSize;
  const pageCount = Math.max(1, Math.ceil(rows.length / size));

  useEffect(() => setPage(1), [resetKey]);
  const current = Math.min(page, pageCount);
  const pageRows = rows.slice((current - 1) * size, current * size);

  return (
    <div>
      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {columns.map((c) => (
                <th
                  key={c.key}
                  className={`th ${c.num ? 'text-right' : ''} ${c.onSort ? 'cursor-pointer select-none' : ''}`}
                  onClick={c.onSort}
                >
                  {c.label}{c.sortIcon ? ` ${c.sortIcon}` : ''}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading &&
              [0, 1, 2].map((i) => (
                <tr key={i}>
                  <td colSpan={columns.length} className="td">
                    <div className="h-4 animate-pulse rounded bg-surface-2" />
                  </td>
                </tr>
              ))}
            {!loading && pageRows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="p-10 text-center text-muted">{emptyText}</td>
              </tr>
            )}
            {!loading &&
              pageRows.map((r) => (
                <tr key={r._id} onClick={() => onRowClick && onRowClick(r)} className={`hover:bg-surface-1 ${onRowClick ? 'cursor-pointer' : ''}`}>
                  {columns.map((c) => (
                    <td key={c.key} className={`td ${c.num ? 'text-right tabular-nums' : ''}`}>
                      {c.render(r)}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <Pagination page={current} pageCount={pageCount} total={rows.length} onChange={setPage} />
    </div>
  );
}
