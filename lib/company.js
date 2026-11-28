// Who can sign in. Passwords live only in Firebase Authentication.
// To add a person: add a line here AND create the same email in
// Firebase Console -> Authentication -> Users.
export const ACCOUNTS = [
  { id: 'staff', label: 'Piyush', email: 'staff@vinere.local', role: 'staff' },
  { id: 'staff1', label: 'Arpan', email: 'staff1@vinere.local', role: 'staff' },
  { id: 'seller', label: 'Het', email: 'seller@vinere.local', role: 'seller' }
];

export const accountByEmail = (email) =>
  ACCOUNTS.find((a) => a.email.toLowerCase() === String(email || '').toLowerCase()) || null;
