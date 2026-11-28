'use client';
import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { accountByEmail } from '@/lib/company';
import { fetchOrders, fetchTrading, fetchExpenses, fetchCourier } from '@/lib/data';
import { APP_CONFIG, DK } from '@/lib/keys';
import { statusOf } from '@/lib/format';
import LoginScreen from '@/components/LoginScreen';
import Topbar from '@/components/Topbar';
import OrdersView, { filterCount } from '@/components/OrdersView';
import TradingView, { filterTrading } from '@/components/TradingView';
import ExpensesView, { filterExpenses } from '@/components/ExpensesView';
import CourierView, { filterCourier } from '@/components/CourierView';

export default function Home() {
  const [user, setUser] = useState(undefined); // undefined = still checking
  const [view, setView] = useState('orders');
  const [search, setSearch] = useState('');
  const [data, setData] = useState({ orders: [], trading: [], expenses: [], courier: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
      const [orders, trading, expenses, courier] = await Promise.all([
        fetchOrders(), fetchTrading(), fetchExpenses(), fetchCourier()
      ]);
      setData({ orders, trading, expenses, courier });
    } catch (e) {
      console.error(e);
      setError('Could not load data. Check your internet connection and try Refresh.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { if (user) load(); }, [user, load]);

  if (user === undefined) return <div className="p-10 text-center text-muted">Loading…</div>;
  if (!user) return <LoginScreen />;

  // Gold rate = the rate saved on any unsold order, otherwise the default.
  const withRate = data.orders.find((r) => statusOf(r, DK.paymentStatus) === 'Not Sold' && parseFloat(r['Gold Rate']) > 0);
  const goldRate = withRate ? parseFloat(withRate['Gold Rate']) : APP_CONFIG.defaultGoldRate;

  const counts = {
    orders: filterCount(data.orders, search),
    trading: filterTrading(data.trading, search).length,
    expenses: filterExpenses(data.expenses, search).length,
    courier: filterCourier(data.courier, search).length
  };

  return (
    <div className="min-h-screen bg-surface-1">
      <Topbar
        view={view} onView={setView}
        search={search} onSearch={setSearch}
        count={counts[view]}
        onRefresh={load}
        onSignOut={() => signOut(auth)}
        who={user.label}
        goldRate={goldRate}
      />
      <main className="mx-auto max-w-[1600px] p-4">
        {error && <div className="mb-3 rounded-lg bg-danger-soft p-3 text-sm text-danger">{error}</div>}
        {view === 'orders' && <OrdersView rows={data.orders} loading={loading} q={search} goldRate={goldRate} />}
        {view === 'trading' && <TradingView rows={data.trading} loading={loading} q={search} />}
        {view === 'expenses' && <ExpensesView rows={data.expenses} loading={loading} q={search} />}
        {view === 'courier' && <CourierView rows={data.courier} loading={loading} q={search} />}
      </main>
    </div>
  );
}
