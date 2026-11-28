'use client';
import { useEffect, useState } from 'react';
import Pagination from './Pagination';
import { APP_CONFIG } from '@/lib/keys';

// Desktop: a normal table.  Phone: tappable tiles that expand to show every detail.
// columns = [{ key, label, num, render(row), card: false (leave out of the tile details) }]
// card    = { title(row), subtitle(row), amount(row), badge(row) }
export default function DataTable({ rows, columns, loading, emptyText, resetKey, onRowClick, card }) {
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState(null);
  const size = APP_CONFIG.pageSize;
  const pageCount = Math.max(1, Math.ceil(rows.length / size));

  useEffect(() => { setPage(1); setOpenId(null); }, [resetKey]);
  const current = Math.min(page, pageCount);
  const pageRows = rows.slice((current - 1) * size, current * size);

  return (
    <div>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-xl border border-line bg-surface md:block">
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
                  <td colSpan={columns.length} className="td"><div className="h-4 animate-pulse rounded bg-surface-2" /></td>
                </tr>
              ))}
            {!loading && pageRows.length === 0 && (
              <tr><td colSpan={columns.length} className="p-10 text-center text-muted">{emptyText}</td></tr>
            )}
            {!loading &&
              pageRows.map((r) => (
                <tr
                  key={r._id}
                  onClick={() => onRowClick && onRowClick(r)}
                  className={`hover:bg-surface-1 ${onRowClick ? 'cursor-pointer' : ''}`}
                >
                  {columns.map((c) => (
                    <td key={c.key} className={`td ${c.num ? 'text-right tabular-nums' : ''}`}>{c.render(r)}</td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Phone tiles */}
      <div className="space-y-2 md:hidden">
        {loading && [0, 1, 2].map((i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-surface-2" />)}
        {!loading && pageRows.length === 0 && (
          <div className="rounded-xl border border-line bg-surface p-8 text-center text-muted">{emptyText}</div>
        )}
        {!loading &&
          pageRows.map((r, i) => (
            <Tile
              key={r._id}
              row={r}
              index={i}
              columns={columns}
              card={card}
              open={openId === r._id}
              onToggle={() => setOpenId(openId === r._id ? null : r._id)}
              onEdit={onRowClick}
            />
          ))}
      </div>

      <Pagination page={current} pageCount={pageCount} total={rows.length} onChange={setPage} />
    </div>
  );
}

function Tile({ row, index, columns, card, open, onToggle, onEdit }) {
  const details = columns
    .filter((c) => c.card !== false)
    .map((c) => ({ key: c.key, label: c.label, value: c.render(row) }))
    .filter((d) => d.value !== '' && d.value != null && d.value !== false);

  return (
    <div
      className="animate-fade-up overflow-hidden rounded-xl border border-line bg-surface shadow-sm"
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
    >
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-3 px-3 py-3 text-left">
        <div className="min-w-0 flex-1">
          <div className="truncate font-medium">{card.title(row)}</div>
          <div className="truncate text-xs text-muted">{card.subtitle(row)}</div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="text-sm font-medium tabular-nums">{card.amount(row)}</div>
          {card.badge(row)}
        </div>
        <span className={`text-muted transition-transform duration-300 ${open ? 'rotate-180' : ''}`}>▾</span>
      </button>

      <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <div className="border-t border-line-soft px-3 py-3">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {details.map((d) => (
                <div key={d.key} className="min-w-0">
                  <dt className="text-[11px] uppercase tracking-wide text-muted">{d.label}</dt>
                  <dd className="break-words">{d.value}</dd>
                </div>
              ))}
            </dl>
            {onEdit && (
              <button type="button" className="btn mt-3 w-full" onClick={() => onEdit(row)}>Edit</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
