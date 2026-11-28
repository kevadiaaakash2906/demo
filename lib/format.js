import { DK, APP_CONFIG } from './keys';

export const today = () => new Date().toISOString().split('T')[0];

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

// All the jewellery maths in one place (used by the form and by the gold-rate update).
export function computeOrder({ netWt, multiplier, lCharges, diamAmount, flatLabor, goldRate }) {
  const net = parseFloat(netWt) || 0;
  const mult = parseFloat(multiplier) || APP_CONFIG.defaultMultiplier;
  const lCharge = parseFloat(lCharges) || APP_CONFIG.defaultLabor;
  const diam = parseFloat(diamAmount) || 0;
  const pgWt = net * mult;
  const goldAmt = pgWt * goldRate;
  const laborAmt = flatLabor ? lCharge : net * lCharge;
  const subTotal = goldAmt + diam + laborAmt;
  return { mult, lCharge, diam, pgWt, goldAmt, laborAmt, subTotal, usd: subTotal / APP_CONFIG.usdRate };
}

// Sub total shown in the table: unsold items use today's gold rate, sold items use saved amounts.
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
  if (statusOf(r, DK.paymentStatus) === 'Not Sold') return orderSubTotal(r, goldRate) / APP_CONFIG.usdRate;
  return parseFloat(r[DK.usd]) || 0;
}

// What to write on an unsold order when the gold rate changes.
export function goldPatch(r, rate) {
  const net = parseFloat(r[DK.netWt]) || 0;
  const mult = parseFloat(r[DK.multiplier]) || APP_CONFIG.defaultMultiplier;
  const pgWt = net * mult;
  const goldAmt = pgWt * rate;
  const subTotal = goldAmt + (parseFloat(r[DK.laborAmt]) || 0) + (parseFloat(r[DK.diamAmount]) || 0);
  return {
    [DK.pgWt]: pgWt.toFixed(3),
    [DK.goldAmt]: String(Math.round(goldAmt)),
    [DK.subTotal]: String(Math.round(subTotal)),
    [DK.usd]: (subTotal / APP_CONFIG.usdRate).toFixed(2),
    'Gold Rate': String(rate)
  };
}
