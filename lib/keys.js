// Field names exactly as stored in your Firestore documents.
export const DK = {
  sr: 'Sr. No.', customer: 'CUSTOMER', style: 'Style No.', jewelryType: 'Jewelry Type', date: 'Date',
  grossWt: 'Gross Wt', diaQty: 'Dia Qty', inCt: 'IN CT', colourStone: 'COLOUR STONE',
  netWt: 'Net Wt', multiplier: 'Multiplier', pgWt: 'Pg Wt', goldAmt: 'Gold Amount',
  diamAmount: 'Diam Amount', lCharges: 'L CHARGES', laborAmt: 'Labor Amount',
  subTotal: 'SUB TOTAL', usd: '$', soldTo: 'Sold To', salePrice: 'Sale Price',
  dateSold: 'Date Sold', amountPaid: 'Amount Paid', balanceDue: 'Balance Due',
  paymentStatus: 'Payment Status', paymentLog: 'Payment Log', memoNo: 'Memo No.',
  diamondShape: 'Diamond Shape', buyerId: 'Buyer ID'
};

export const TK = {
  sr: 'Sr. No.', date: 'Date', item: 'Item', vendor: 'Vendor', purchasePrice: 'Purchase Price',
  salePrice: 'Sale Price', dateSold: 'Date Sold', soldTo: 'Sold To', amountPaid: 'Amount Paid',
  balanceDue: 'Balance Due', paymentStatus: 'Payment Status', paymentLog: 'Payment Log',
  notes: 'Notes', memoNo: 'Memo No.', buyerId: 'Buyer ID'
};

export const EK = {
  sr: 'Sr. No.', date: 'Date', category: 'Category', description: 'Description',
  amount: 'Amount', seller: 'Seller', reimbursed: 'Reimbursed',
  reimbursementDate: 'Reimbursement Date', notes: 'Notes'
};

export const CK = { sr: 'Sr. No.', date: 'Date', tracking: 'Tracking No.', amount: 'Amount' };

export const APP_CONFIG = {
  usdRate: 94, defaultMultiplier: 0.595, defaultLabor: 900, pageSize: 50, defaultGoldRate: 16000
};

// Shared settings saved in Firestore (gold rate, dollar rate, defaults) replace these starting values.
export function applySettings(s = {}) {
  if (s.usdRate > 0) APP_CONFIG.usdRate = s.usdRate;
  if (s.defaultMultiplier > 0) APP_CONFIG.defaultMultiplier = s.defaultMultiplier;
  if (s.defaultLabor > 0) APP_CONFIG.defaultLabor = s.defaultLabor;
}

export const JEWELRY_TYPES = ['Bracelet', 'Necklace', 'Ring', 'Earring'];
export const EXPENSE_CATEGORIES = ['Travel', 'Food', 'Accommodation', 'Marketing', 'Office', 'Shipping', 'Misc'];

export const DIAMOND_SHAPES = {
  Round: [{ value: 'Round', label: 'Standard' }, { value: 'Round Bezel', label: 'Bezel' }],
  Oval: ['East/West', 'North/South', 'Bezel East/West', 'Bezel North/South'].map((l) => ({ value: `Oval ${l}`, label: l })),
  Marquise: ['East/West', 'North/South', 'Bezel East/West', 'Bezel North/South'].map((l) => ({ value: `Marquise ${l}`, label: l })),
  Emerald: ['East/West', 'North/South', 'Bezel East/West', 'Bezel North/South'].map((l) => ({ value: `Emerald ${l}`, label: l })),
  Pear: ['East/West', 'North/South', 'Bezel East/West', 'Bezel North/South'].map((l) => ({ value: `Pear ${l}`, label: l })),
  Radiant: ['East/West', 'North/South', 'Bezel East/West', 'Bezel North/South'].map((l) => ({ value: `Radiant ${l}`, label: l })),
  Cushion: [{ value: 'Cushion', label: 'Standard' }, { value: 'Cushion Bezel', label: 'Bezel' }, { value: 'Cushion Half Bezel', label: 'Half Bezel' }],
  'Fancy Mix': [{ value: 'Fancy Mix', label: 'Standard' }, { value: 'Fancy Mix Bezel', label: 'Bezel' }]
};

export const shapeBase = (value) =>
  Object.keys(DIAMOND_SHAPES).find((b) => DIAMOND_SHAPES[b].some((v) => v.value === value)) || '';
