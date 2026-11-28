// Field names exactly as stored in your Firestore documents.
export const DK = {
  sr: 'Sr. No.', customer: 'CUSTOMER', style: 'Style No.', jewelryType: 'Jewelry Type', date: 'Date',
  grossWt: 'Gross Wt', inCt: 'IN CT', netWt: 'Net Wt', multiplier: 'Multiplier',
  goldAmt: 'Gold Amount', diamAmount: 'Diam Amount', laborAmt: 'Labor Amount',
  usd: '$', soldTo: 'Sold To', salePrice: 'Sale Price', paymentStatus: 'Payment Status',
  memoNo: 'Memo No.', diamondShape: 'Diamond Shape'
};

export const TK = {
  sr: 'Sr. No.', date: 'Date', item: 'Item', vendor: 'Vendor', purchasePrice: 'Purchase Price',
  salePrice: 'Sale Price', soldTo: 'Sold To', paymentStatus: 'Payment Status', memoNo: 'Memo No.'
};

export const EK = {
  sr: 'Sr. No.', date: 'Date', category: 'Category', description: 'Description',
  amount: 'Amount', seller: 'Seller'
};

export const CK = { sr: 'Sr. No.', date: 'Date', tracking: 'Tracking No.', amount: 'Amount' };

export const APP_CONFIG = { usdRate: 94, defaultMultiplier: 0.595, pageSize: 50, defaultGoldRate: 16000 };
