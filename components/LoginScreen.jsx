'use client';
import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { ACCOUNTS } from '@/lib/company';

const ERRORS = {
  'auth/wrong-password': 'Incorrect password',
  'auth/invalid-credential': 'Incorrect password',
  'auth/invalid-login-credentials': 'Incorrect password',
  'auth/user-disabled': 'This account has been disabled',
  'auth/too-many-requests': 'Too many attempts — wait 1 minute and try again'
};

export default function LoginScreen() {
  const [accountId, setAccountId] = useState(() => {
    if (typeof window === 'undefined') return ACCOUNTS[0].id;
    const saved = localStorage.getItem('vinere_role');
    return ACCOUNTS.some((a) => a.id === saved) ? saved : ACCOUNTS[0].id;
  });
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!password.trim()) return;
    const acct = ACCOUNTS.find((a) => a.id === accountId);
    setError('');
    setBusy(true);
    try {
      await signInWithEmailAndPassword(auth, acct.email, password.trim());
      localStorage.setItem('vinere_role', acct.id);
    } catch (err) {
      setError(
        err.code === 'auth/user-not-found'
          ? `No account set up for ${acct.label} yet`
          : ERRORS[err.code] || 'Sign-in failed — please try again'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink px-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl bg-[#2A2622] p-8 shadow-2xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/vinere-logo-white.png" alt="VINÉRE Jewellery" className="mx-auto h-16 w-auto" />
        <div className="flex flex-wrap justify-center gap-2">
          {ACCOUNTS.map((a) => (
            <button
              type="button"
              key={a.id}
              onClick={() => setAccountId(a.id)}
              className={`rounded-full px-4 py-1.5 text-sm transition ${
                a.id === accountId ? 'bg-primary text-white' : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          autoFocus
          autoComplete="current-password"
          className="w-full rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-white placeholder-white/50 outline-none focus:border-primary"
        />
        <button className="btn w-full py-2.5" disabled={busy}>{busy ? 'Checking…' : 'Unlock'}</button>
        <div className="min-h-5 text-center text-sm text-red-300">{error}</div>
      </form>
    </div>
  );
}
