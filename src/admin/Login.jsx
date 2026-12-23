import { useState } from 'react';
import { useAuth } from './lib/auth';
import { Button, ErrorNote, Field, Input } from './ui';

export function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-night p-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl bg-white p-7 shadow-2xl">
        <img src="/images/byjo-logo.webp" alt="Byjo" className="mb-5 h-14 w-auto" />
        <h1 className="font-display text-3xl font-extrabold uppercase tracking-wide">Admin sign in</h1>
        <p className="mb-6 mt-1 text-sm text-slate-500">Biro Power · leads, demos and orders</p>
        <div className="space-y-4">
          <Field label="Email">
            <Input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field label="Password">
            <Input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          <ErrorNote text={error} />
          <Button type="submit" variant="primary" className="w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
        </div>
      </form>
    </div>
  );
}
