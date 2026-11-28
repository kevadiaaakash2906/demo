'use client';

const VIEWS = [
  { id: 'orders', label: 'Orders' },
  { id: 'trading', label: 'Trading' },
  { id: 'expenses', label: 'Expenses' },
  { id: 'courier', label: 'Courier' }
];
const NEW_LABEL = { orders: 'Order', trading: 'Trade', expenses: 'Expense', courier: 'Courier' };

export default function Topbar({
  view, onView, search, onSearch, count, loading, onRefresh, onSignOut, who, goldRate, canEdit, onNew, onSettings
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-line-soft bg-surface/95 backdrop-blur">
      <div className="flex items-center justify-between gap-2 px-4 pt-3">
        <div className="text-lg font-bold tracking-wide">
          VINÉRE<span className="mx-1 text-primary">·</span>Ledger
        </div>
        <div className="flex items-center gap-1.5">
          <span className="mr-1 hidden text-xs text-muted md:inline">Gold ₹{goldRate.toLocaleString('en-IN')}/g</span>
          <button className="btn btn-secondary !px-3" onClick={onRefresh} title="Refresh" aria-label="Refresh">
            <span className={`inline-block ${loading ? 'animate-spin' : ''}`}>↻</span>
          </button>
          {canEdit && (
            <button className="btn btn-secondary !px-3" onClick={onSettings} title="Settings" aria-label="Settings">⚙</button>
          )}
          <button className="btn btn-secondary !px-3" onClick={onSignOut} title={`Signed in as ${who}`} aria-label="Sign out">
            <span className="hidden sm:inline">Sign out</span>
            <span className="sm:hidden">⎋</span>
          </button>
          {canEdit && (
            <button className="btn hidden md:inline-flex" onClick={onNew}>+ {NEW_LABEL[view]}</button>
          )}
        </div>
      </div>

      <nav className="no-scrollbar flex gap-1 overflow-x-auto px-4 py-2">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            onClick={() => onView(v.id)}
            className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              view === v.id ? 'bg-primary text-white shadow' : 'bg-surface-2 text-muted hover:bg-surface-3'
            }`}
          >
            {v.label}
          </button>
        ))}
      </nav>

      <div className="flex items-center gap-3 px-4 pb-3">
        <div className="relative w-full md:w-80">
          <input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search…"
            autoComplete="off"
            spellCheck={false}
            className="pill w-full pr-8"
          />
          {search && (
            <button onClick={() => onSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted" aria-label="Clear search">×</button>
          )}
        </div>
        <span className="whitespace-nowrap text-xs text-muted">{count} results</span>
      </div>
    </header>
  );
}
