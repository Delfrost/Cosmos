'use client';

import { useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function SignInForm({ admin = false }: { admin?: boolean }) {
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pending = useRef(false);
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError('');

    try {
      const fields = Object.fromEntries(new FormData(event.currentTarget));
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...fields, action: register ? 'register' : 'login' }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? 'Sign-in failed. Try again.');
      } else if (admin && data.user?.role !== 'admin') {
        setError('Use an administrator account to sign in here.');
      } else {
        router.replace(admin ? '/admin/dashboard' : '/portal');
      }
    } catch {
      setError('Couldn’t connect. Try again.');
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <main className="signin-page">
      <div className="signin-panel">
        <Link className="wordmark" href="/"><span className="studio-mark" aria-hidden="true" /> Kestro Studios</Link>
        <h1>{admin ? 'Admin sign-in' : register ? 'Create a client account' : 'Client portal'}</h1>
        {!admin && <p>Review project milestones and invoices.</p>}
        <form className="contact-form" onSubmit={submit}>
          {register && <>
            <label className="field">Name<input name="name" autoComplete="name" minLength={2} maxLength={100} required /></label>
            <label className="field"><span>Company <small>(optional)</small></span><input name="companyName" autoComplete="organization" maxLength={200} /></label>
          </>}
          <label className="field">Email<input type="email" name="email" autoComplete="username" maxLength={254} required /></label>
          <label className="field">Password<input key={String(register)} type="password" name="password" autoComplete={register ? 'new-password' : 'current-password'} minLength={8} maxLength={256} required /></label>
          {error && <p role="alert" className="form-error">{error}</p>}
          <button className="studio-button" type="submit" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
        </form>
        {!admin && <button type="button" className="signin-switch" disabled={busy} onClick={() => { setRegister(!register); setError(''); }}>
          {register ? 'Already have an account? Sign in' : 'Create a client account'}
        </button>}
      </div>
    </main>
  );
}
