import {
  collection, doc, getDoc, getDocs, setDoc, deleteDoc, serverTimestamp, writeBatch
} from 'firebase/firestore';
import { db } from './firebase';
import { syncToSheet, forSheet } from './sheet';

const PREFIX = { orders: 'order', trading: 'trade', expenses: 'expense', courier: 'courier' };
const srOf = (r) => parseInt(r['Sr. No.']) || 0;
const withoutId = ({ _id, ...rest }) => rest;

async function fetchAll(name) {
  const snap = await getDocs(collection(db, name));
  const rows = snap.docs.map((d) => ({ _id: d.id, ...d.data() }));
  rows.sort((a, b) => srOf(a) - srOf(b));
  return rows;
}

export const fetchOrders = () => fetchAll('orders');
export const fetchTrading = () => fetchAll('trading');
export const fetchExpenses = () => fetchAll('expenses');
export const fetchCourier = () => fetchAll('courier');

export const nextSr = (rows) => (rows.length ? Math.max(...rows.map(srOf)) + 1 : 1);

export async function addRecord(col, data) {
  const id = `${PREFIX[col]}_${data['Sr. No.']}`;
  await setDoc(doc(db, col, id), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  syncToSheet({ ...data, _collection: col, _id: id });
  return id;
}

// existing = the row as it was before, so the sheet always receives the complete, up-to-date row.
export async function updateRecord(col, id, data, existing = {}) {
  await setDoc(doc(db, col, id), { ...data, updatedAt: serverTimestamp() }, { merge: true });
  syncToSheet({ ...forSheet(existing), ...data, _collection: col });
}

// Deletes a row, then moves every later row down by one so Sr. numbers stay continuous.
export async function deleteRecord(col, row, rows) {
  await deleteDoc(doc(db, col, row._id));
  syncToSheet({ 'Sr. No.': row['Sr. No.'], _action: 'delete', _collection: col });
  const deleted = srOf(row);
  if (!deleted) return;
  const later = rows.filter((r) => srOf(r) > deleted).sort((a, b) => srOf(a) - srOf(b));
  for (const r of later) {
    const newSr = String(srOf(r) - 1);
    const batch = writeBatch(db);
    batch.set(doc(db, col, `${PREFIX[col]}_${newSr}`), { ...withoutId(r), 'Sr. No.': newSr, updatedAt: serverTimestamp() });
    batch.delete(doc(db, col, r._id));
    await batch.commit();
    syncToSheet({ ...forSheet(r), 'Sr. No.': newSr, _collection: col, _id: `${PREFIX[col]}_${newSr}` });
    syncToSheet({ 'Sr. No.': r['Sr. No.'], _action: 'delete', _collection: col });
  }
}

/* ---------- Shared settings (one document, saved for everyone) ---------- */
export async function fetchSettings() {
  const snap = await getDoc(doc(db, 'settings', 'goldRate'));
  if (!snap.exists()) return {};
  const d = snap.data();
  const pos = (v) => (parseFloat(v) > 0 ? parseFloat(v) : null);
  return {
    goldRate: pos(d.rate),
    usdRate: pos(d.usdRate),
    defaultMultiplier: pos(d.defaultMultiplier),
    defaultLabor: pos(d.defaultLabor)
  };
}

export async function saveSettings(values) {
  await setDoc(doc(db, 'settings', 'goldRate'), { ...values, updatedAt: serverTimestamp() }, { merge: true });
}

// Saves the gold rate and re-prices every unsold order with it.
export async function saveGoldRate(rate, unsoldOrders, patchFor) {
  await saveSettings({ rate });
  for (let i = 0; i < unsoldOrders.length; i += 400) {
    const batch = writeBatch(db);
    unsoldOrders.slice(i, i + 400).forEach((r) => {
      batch.set(doc(db, 'orders', r._id), { ...patchFor(r, rate), updatedAt: serverTimestamp() }, { merge: true });
    });
    await batch.commit();
    unsoldOrders.slice(i, i + 400).forEach((r) => {
      syncToSheet({ ...forSheet(r), ...patchFor(r, rate), _collection: 'orders' });
    });
  }
}
