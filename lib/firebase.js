import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Same Firebase project your current ledger already uses (p-vinere),
// so all your existing data shows up unchanged.
const firebaseConfig = {
  apiKey: 'AIzaSyCBmJJREDFQl75kjFOn2JOVHv60eHCbAFA',
  authDomain: 'p-vinere.firebaseapp.com',
  databaseURL: 'https://p-vinere-default-rtdb.firebaseio.com',
  projectId: 'p-vinere',
  storageBucket: 'p-vinere.firebasestorage.app',
  messagingSenderId: '143053734081',
  appId: '1:143053734081:web:da34ae3133cd7cea3f9440'
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
