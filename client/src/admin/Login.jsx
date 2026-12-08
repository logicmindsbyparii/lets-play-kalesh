import { useState } from 'react';
import { api } from './api.js';
import Logo from '../components/Logo.jsx';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }
    setLoading(true);
    try {
      const d = await api('/login', { method: 'POST', body: { email, password } });
      onLogin(d.email);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const input =
    'w-full rounded-2xl border-2 border-kblack/10 bg-white px-5 py-4 text-base font-semibold text-kblack outline-none transition focus:border-kred focus:ring-4 focus:ring-kred/15';

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-kred px-5 py-12">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.45)_100%)]" aria-hidden="true" />
      <div className="relative w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo className="w-44" textClassName="text-6xl" />
        </div>
        <form onSubmit={submit} noValidate className="rounded-[2rem] bg-white p-8 text-kblack shadow-[0_40px_100px_-30px_rgba(0,0,0,0.7)] sm:p-10">
          <h1 className="font-display text-3xl uppercase">Admin login</h1>
          <p className="mt-1 text-sm font-semibold text-kblack/55">Registrations dashboard</p>
          <div className="mt-8 flex flex-col gap-5">
            <div>
              <label htmlFor="admin-email" className="mb-2 block text-xs font-extrabold uppercase tracking-[0.2em] text-kblack/70">Email</label>
              <input id="admin-email" type="email" autoComplete="username" className={input} value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <label htmlFor="admin-password" className="mb-2 block text-xs font-extrabold uppercase tracking-[0.2em] text-kblack/70">Password</label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className={`${input} pr-13`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl text-kblack/50 transition hover:bg-kblack/5 hover:text-kred focus-visible:outline-kred"
                >
                  {showPassword ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20C7 20 2.73 16.11 1 12c.73-1.74 1.84-3.32 3.24-4.63" />
                      <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c5 0 9.27 3.89 11 8a11.05 11.05 0 0 1-2.16 3.19" />
                      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
            {error && <p role="alert" className="rounded-2xl bg-kred/10 px-4 py-3 text-sm font-bold text-kred">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="mt-2 inline-flex min-h-[3.5rem] items-center justify-center gap-3 rounded-full bg-kblack px-8 font-black uppercase tracking-[0.2em] text-white transition hover:bg-kred disabled:opacity-60"
            >
              {loading && <span className="h-5 w-5 animate-spin rounded-full border-[3px] border-white/40 border-t-white" aria-hidden="true" />}
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </div>
        </form>
        <p className="mt-6 text-center text-xs font-semibold text-white/70">
          <a href="/" className="inline-flex min-h-11 items-center px-3 underline-offset-4 hover:underline">← Back to site</a>
        </p>
      </div>
    </div>
  );
}
