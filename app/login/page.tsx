'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

function LoginForm() {
  const params = useSearchParams();
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'signup'>(params.get('mode') === 'signup' ? 'signup' : 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(''); setMessage('');
    const supabase = createClient();
    if (mode === 'signup') {
      const site = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
      const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${site}/auth/callback` } });
      if (error) setError(error.message);
      else if (data.session) router.push('/dashboard');
      else setMessage('Check your email for a confirmation link, then come back and log in.');
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message);
      else { router.push('/dashboard'); router.refresh(); }
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="card" style={{ maxWidth: 420, margin: '40px auto' }}>
      <h2>{mode === 'signup' ? 'Create your page' : 'Welcome back'}</h2>
      <label className="f">Email<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label className="f">Password<input type="password" required minLength={8} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} /></label>
      {mode === 'signup' && <p className="note">At least 8 characters.</p>}
      {error && <p className="err" role="alert">{error}</p>}
      {message && <p className="ok" role="status">{message}</p>}
      <button className="btn main" disabled={busy}>{busy ? 'Please wait…' : mode === 'signup' ? 'Sign up' : 'Log in'}</button>
      <button type="button" className="btn ghost" onClick={() => { setMode(mode === 'signup' ? 'login' : 'signup'); setError(''); setMessage(''); }}>
        {mode === 'signup' ? 'Already have an account? Log in' : 'New here? Create an account'}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <>
      <header className="wrap top"><Link href="/" className="logo">Linkpage</Link></header>
      <div className="wrap">
        <Suspense fallback={null}><LoginForm /></Suspense>
      </div>
    </>
  );
}
