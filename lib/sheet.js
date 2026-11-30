// Sends every add / edit / delete to your Google Sheet (same Apps Script link your old ledger used).
// The sheet is a copy: Firebase stays the main database, and changes typed directly into the sheet do not come back.
const SHEET_URL = 'https://script.google.com/macros/s/AKfycbyH6Mf611gWAfNlxR_PFxDQ52qODn8Epw9gEeBPMDaBYmDf86TXgRK1SbZXXlOIf2jwgw/exec?secret=vinere-sync-2026';

const queue = [];
let running = false;
let notify = null;

// The page registers a function that shows "Synced" / "failed" messages.
export function setSheetNotifier(fn) { notify = fn; }

// Firestore bookkeeping fields the sheet doesn't need.
export const forSheet = ({ _id, createdAt, updatedAt, ...rest }) => rest;

async function drain() {
  if (running) return;
  running = true;
  while (queue.length) {
    const payload = queue.shift();
    try {
      await fetch(SHEET_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload)
      });
      notify && notify(true);
    } catch (err) {
      console.error('Sheet sync failed', err);
      notify && notify(false);
    }
    // Small pause so a bulk change (e.g. new gold rate) doesn't flood the sheet script.
    await new Promise((r) => setTimeout(r, 250));
  }
  running = false;
}

// Changes are sent one at a time, in the order they were made.
export function syncToSheet(payload) {
  queue.push(payload);
  drain();
}
