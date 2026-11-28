import { collection, getDocs } from 'firebase/firestore';
import { db } from './firebase';

async function fetchAll(name) {
  const snap = await getDocs(collection(db, name));
  const rows = snap.docs.map((d) => ({ _id: d.id, ...d.data() }));
  rows.sort((a, b) => (parseInt(a['Sr. No.']) || 0) - (parseInt(b['Sr. No.']) || 0));
  return rows;
}

export const fetchOrders = () => fetchAll('orders');
export const fetchTrading = () => fetchAll('trading');
export const fetchExpenses = () => fetchAll('expenses');
export const fetchCourier = () => fetchAll('courier');
