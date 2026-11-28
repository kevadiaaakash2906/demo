import { DK, APP_CONFIG } from './keys';

export function fmtDate(d) {
  if (!d) return '';
  const date = new Date(d);
  if (isNaN(date)) return String(d);
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function fmtMoney(n) {
  const num = parseFloat(n);
  if (isNaN(num)) return '—';
  return num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export const statusOf = (r, key) => String(r[key] || 'Not Sold').trim();

// Sub total: unsold items use today's gold rate, sold items use the saved amounts.
export function orderSubTotal(r, goldRate) {
  const labor = parseFloat(r[DK.laborAmt]) || 0;
  const diam = parseFloat(r[DK.diamAmount]) || 0;
  if (statusOf(r, DK.paymentStatus) === 'Not Sold') {
    const net = parseFloat(r[DK.netWt]) || 0;
    const mult = parseFloat(r[DK.multiplier]) || APP_CONFIG.defaultMultiplier;
    return net * mult * goldRate + labor + diam;
  }
  return (parseFloat(r[DK.goldAmt]) || 0) + labor + diam;
}

export function orderUsd(r, goldRate) {
  if (statusOf(r, DK.paymentStatus) === 'Not Sold') {
    return orderSubTotal(r, goldRate) / APP_CONFIG.usdRate;
  }
  return parseFloat(r[DK.usd]) || 0;
}
