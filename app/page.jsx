'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { accountByEmail } from '@/lib/company';
import {
  fetchOrders, fetchTrading, fetchExpenses, fetchCourier, fetchSettings, saveSettings, saveGoldRate
} from '@/lib/data';
import { APP_CONFIG, DK, applySettings } from '@/lib/keys';
import { goldPatch, statusOf } from '@/lib/format';
import { kpisFor } from '@/lib/stats';
import { setSheetNotifier } from '@/lib/sheet';
import LoginScreen from '@/components/LoginScreen';
import Topbar from '@/components/Topbar';
import OrdersView, { filterCount } from '@/components/OrdersView';
import TradingView, { filterTrading } from '@/components/TradingView';
import ExpensesView, { filterExpenses } from '@/components/ExpensesView';
import CourierView, { filterCourier } from '@/components/CourierView';
import OrderPanel from '@/components/OrderPanel';
import TradePanel from '@/components/TradePanel';
import ExpensePanel from '@/components/ExpensePanel';
import CourierPanel from '@/components/CourierPanel';
import SettingsPanel from '@/components/SettingsPanel';
import KpiGrid from '@/components/KpiGrid';

export default function Home() {
  const [user, setUser] = useState(undefined); // undefined = still checking
  const [view, setView] = useState('orders');
  const [search, setSearch] = useState('');
  const [data, setData] = useState({ orders: [], trading: [], expenses: [], courier: [] });
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [panel, setPanel] = useState(null); // { type, row }
  const [toast, setToast] = useState(null);
  const showToastRef = useRef(() => {});

  // "Synced to Google Sheet" messages (shown at most once every few seconds; failures always shown).
  const lastSyncToast = useRef(0);
  useEffect(() => {
    setSheetNotifier((ok) => {
      const now = Date.now();
      if (!ok) return showToastRef.current('Sheet sync failed', 'error');
      if (now - lastSyncToast.current > 4000) {
        lastSyncToast.current = now;
        showToastRef.current('Synced to Google Sheet');
      }
    });
  }, []);

  // Who is signed in? The Firebase account decides the role, never the browser.
  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      if (!u) return setUser(null);
      const acct = accountByEmail(u.email);
      if (!acct) { signOut(auth); return setUser(null); }
      setUser(acct);
    });
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [orders, trading, expenses, courier, shared] = await Promise.all([
        fetchOrders(), fetchTrading(), fetchExpenses(), fetchCourier(), fetchSettings().catch(() => ({}))
      ]);
      setData({ orders, trading, expenses, courier });
      applySettings(shared);
      setSettings(shared);
    } catch (e) {
      console.error(e);
      setError('Could not load data. Check your internet connection and try Refresh.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { if (user) load(); }, [user, load]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };
  showToastRef.current = showToast;

  if (user === undefined) return <div className="p-10 text-center text-muted">Loading…</div>;
  if (!user) return <LoginScreen />;

  const canEdit = user.role === 'staff' || user.role === 'seller';
  const isStaff = user.role === 'staff';

  // Gold rate = rate saved on any unsold order, else the saved setting, else the default.
  const withRate = data.orders.find((r) => statusOf(r, DK.paymentStatus) === 'Not Sold' && parseFloat(r['Gold Rate']) > 0);
  const goldRate = withRate ? parseFloat(withRate['Gold Rate']) : settings.goldRate || APP_CONFIG.defaultGoldRate;

  const counts = {
    orders: filterCount(data.orders, search),
    trading: filterTrading(data.trading, search).length,
    expenses: filterExpenses(data.expenses, search).length,
    courier: filterCourier(data.courier, search).length
  };

  const open = (type) => (row = null) => canEdit && setPanel({ type, row });
  const close = () => setPanel(null);
  const saved = (message) => { close(); showToast(message); load(); };

  // Saves everything changed in Settings. Returns true when it worked.
  async function saveAllSettings({ rate, usdRate, multiplier, labor }) {
    try {
      const pricingChanged =
        usdRate !== APP_CONFIG.usdRate || multiplier !== APP_CONFIG.defaultMultiplier || labor !== APP_CONFIG.defaultLabor;
      if (pricingChanged) {
        await saveSettings({ usdRate, defaultMultiplier: multiplier, defaultLabor: labor });
        applySettings({ usdRate, defaultMultiplier: multiplier, defaultLabor: labor });
      }
      let message = 'Settings saved';
      if (rate !== goldRate) {
        const unsold = data.orders.filter((r) => statusOf(r, DK.paymentStatus) === 'Not Sold');
        await saveGoldRate(rate, unsold, goldPatch);
        message = `Gold rate ₹${rate.toLocaleString('en-IN')} applied to ${unsold.length} order(s)`;
      }
      close();
      showToast(message);
      load();
      return true;
    } catch (e) {
      console.error(e);
      showToast('Could not save settings. Please try again.', 'error');
      return false;
    }
  }

  return (
    <div className="min-h-screen bg-surface-1">
      <Topbar
        view={view} onView={setView}
        search={search} onSearch={setSearch}
        count={counts[view]}
        loading={loading}
        onRefresh={load}
        onSettings={() => setPanel({ type: 'settings' })}
        onSignOut={() => signOut(auth)}
        who={user.label}
        goldRate={goldRate}
        canEdit={canEdit}
        onNew={() => open(view)()}
      />
      <main className="mx-auto max-w-[1600px] p-4 pb-24 md:pb-6">
        {error && <div className="mb-3 rounded-lg bg-danger-soft p-3 text-sm text-danger">{error}</div>}
        <div key={view} className="animate-fade-up">
          <KpiGrid kpis={kpisFor(view, data, goldRate)} loading={loading && !data.orders.length} />
          {view === 'orders' && <OrdersView rows={data.orders} loading={loading} q={search} goldRate={goldRate} onEdit={open('orders')} />}
          {view === 'trading' && <TradingView rows={data.trading} loading={loading} q={search} onEdit={open('trading')} />}
          {view === 'expenses' && <ExpensesView rows={data.expenses} loading={loading} q={search} onEdit={open('expenses')} />}
          {view === 'courier' && <CourierView rows={data.courier} loading={loading} q={search} onEdit={open('courier')} />}
        </div>
      </main>

      {canEdit && !panel && (
        <button
          onClick={() => open(view)()}
          className="fixed bottom-5 right-5 z-30 flex h-14 w-14 animate-pop items-center justify-center rounded-full bg-primary text-3xl text-white shadow-xl transition-transform active:scale-90 md:hidden"
          aria-label="Add new"
        >
          +
        </button>
      )}

      {panel?.type === 'orders' && (
        <OrderPanel row={panel.row} orders={data.orders} trading={data.trading} goldRate={goldRate}
          canDelete={isStaff} onClose={close} onSaved={saved} />
      )}
      {panel?.type === 'trading' && (
        <TradePanel row={panel.row} orders={data.orders} trading={data.trading}
          canDelete={canEdit} onClose={close} onSaved={saved} />
      )}
      {panel?.type === 'expenses' && (
        <ExpensePanel row={panel.row} expenses={data.expenses} canDelete={isStaff} onClose={close} onSaved={saved} />
      )}
      {panel?.type === 'courier' && (
        <CourierPanel row={panel.row} courier={data.courier} canDelete={isStaff} onClose={close} onSaved={saved} />
      )}

      {panel?.type === 'settings' && (
        <SettingsPanel
          goldRate={goldRate}
          usdRate={APP_CONFIG.usdRate}
          multiplier={APP_CONFIG.defaultMultiplier}
          labor={APP_CONFIG.defaultLabor}
          unsoldCount={data.orders.filter((r) => statusOf(r, DK.paymentStatus) === 'Not Sold').length}
          who={user.label}
          role={user.role}
          onSave={saveAllSettings}
          onClose={close}
        />
      )}

      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4">
          <div
            className={`animate-fade-up rounded-lg px-4 py-2 text-sm text-white shadow-lg ${
              toast.type === 'error' ? 'bg-danger' : 'bg-ink'
            }`}
          >
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
}
