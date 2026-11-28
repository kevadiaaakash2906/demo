'use client';

const VIEWS = [
  { id: 'orders', label: 'Orders' },
  { id: 'trading', label: 'Trading' },
  { id: 'expenses', label: 'Expenses' },
  { id: 'courier', label: 'Courier' }
];

export default function Topbar({ view, onView, search, onSearch, count, onRefresh, onSignOut, who, goldRate, canEdit, onNew }) {
  return (
    <header className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-3 border-b border-line-soft bg-surface px-4 py-3">
      <div className="flex items-center gap-4">
        <div className="text-lg font-bold tracking-wide">
          VINÉRE<span className="mx-1 text-primary">·</span>Ledger
        </div>
        <nav className="flex gap-1">
          {VIEWS.map((v) => (
            <button
              key={v.id}
              onClick={() => onView(v.id)}
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                view === v.id ? 'bg-primary-soft text-primary-dark' : 'text-muted hover:bg-surface-2'
              }`}
            >
              {v.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="hidden text-xs text-muted sm:inline">Gold ₹{goldRate.toLocaleString('en-IN')}/g</span>
        <div className="relative">
          <input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search…"
            autoComplete="off"
            spellCheck={false}
            className="pill w-44 pr-7"
          />
          {search && (
            <button onClick={() => onSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted" aria-label="Clear search">×</button>
          )}
        </div>
        <span className="text-xs text-muted">{count} results</span>
        <button className="btn btn-secondary" onClick={onRefresh} title="Refresh">↻</button>
        {canEdit && (
          <button className="btn" onClick={onNew}>
            + {{ orders: 'Order', trading: 'Trade', expenses: 'Expense', courier: 'Courier' }[view]}
          </button>
        )}
        <button className="btn btn-secondary" onClick={onSignOut} title={`Signed in as ${who}`}>Sign out</button>
      </div>
    </header>
  );
}
