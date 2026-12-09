import { useCallback, useEffect, useState } from 'react';
import { api, downloadCsv } from './api.js';
import Logo from '../components/Logo.jsx';

const fmtDate = (d) =>
  new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(d));

const fmtMobile = (m) => {
  const x = /^\+91(\d{5})(\d{5})$/.exec(m || '');
  return x ? `+91 ${x[1]} ${x[2]}` : m;
};

function Stat({ label, value, hint, accent }) {
  return (
    <div className={`rounded-2xl p-4 sm:rounded-3xl sm:p-6 ${accent ? 'bg-kred text-white' : 'bg-white/[0.06] text-white ring-1 ring-white/10'}`}>
      <p className="text-[0.62rem] font-extrabold uppercase leading-snug tracking-[0.15em] opacity-75 sm:text-xs sm:tracking-[0.2em]">{label}</p>
      <p className="mt-2 font-display text-4xl tabular-nums sm:mt-3 sm:text-5xl">{value ?? '—'}</p>
      {hint && <p className="mt-2 hidden text-sm font-semibold opacity-70 sm:block">{hint}</p>}
    </div>
  );
}

export default function Dashboard({ email, onLogout }) {
  const [stats, setStats] = useState(null);
  const [list, setList] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);

  const handleAuthError = useCallback(
    (err) => {
      if (err.status === 401 || err.status === 403) onLogout();
      else setError(err.message);
    },
    [onLogout]
  );

  const loadStats = useCallback(() => api('/stats').then(setStats).catch(handleAuthError), [handleAuthError]);

  const loadList = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: '20' });
    if (query) params.set('search', query);
    return api(`/registrations?${params}`)
      .then((d) => {
        setList(d);
        setError('');
      })
      .catch(handleAuthError)
      .finally(() => setLoading(false));
  }, [page, query, handleAuthError]);

  useEffect(() => { loadStats(); }, [loadStats]);
  useEffect(() => { loadList(); }, [loadList]);

  // Debounced search.
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const refresh = () => {
    loadStats();
    loadList();
  };

  const logout = async () => {
    await api('/logout', { method: 'POST' }).catch(() => {});
    onLogout();
  };

  const exportCsv = async () => {
    setExporting(true);
    try {
      await downloadCsv();
    } catch (err) {
      handleAuthError(err);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-kblack text-white">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-kblack/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-4">
            <Logo className="w-24" textClassName="text-3xl" />
            <span className="hidden rounded-full bg-kred px-3 py-1 text-[0.65rem] font-black uppercase tracking-[0.2em] sm:inline">Admin</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm font-semibold text-white/60 md:inline">{email}</span>
            <button type="button" onClick={logout} className="inline-flex min-h-11 items-center rounded-full border border-white/20 px-4 text-xs font-extrabold uppercase tracking-[0.15em] transition hover:border-kred hover:bg-kred">
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-4xl uppercase sm:text-5xl">Registrations</h1>
            <p className="mt-1 text-sm font-semibold text-white/55">Early-access sign-ups from letsplaykalesh.com</p>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={refresh} className="rounded-full border border-white/20 px-5 py-3 text-xs font-extrabold uppercase tracking-[0.15em] transition hover:bg-white hover:text-kblack">
              Refresh
            </button>
            <button
              type="button"
              onClick={exportCsv}
              disabled={exporting}
              className="inline-flex items-center gap-2 rounded-full bg-kred px-6 py-3 text-xs font-black uppercase tracking-[0.15em] shadow-lg shadow-kred/30 transition hover:bg-white hover:text-kblack disabled:opacity-60"
            >
              {exporting ? 'Exporting…' : 'Export CSV'}
            </button>
          </div>
        </div>

        {error && <p role="alert" className="mt-6 rounded-2xl bg-kred/15 px-4 py-3 text-sm font-bold text-kred">{error}</p>}

        <section className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" aria-label="Statistics">
          <Stat label="Total registered users" value={stats?.total} accent />
          <Stat label="Total signups" value={stats?.total} hint="All-time early-access sign-ups" />
          <Stat label="Signups today" value={stats?.today} />
          <Stat label="Last 7 days" value={stats?.last7Days} />
        </section>

        <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_320px]">
          <section className="min-w-0 rounded-3xl bg-white/[0.04] ring-1 ring-white/10" aria-label="Registration table">
            <div className="flex flex-col gap-3 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between">
              <label className="relative block w-full sm:max-w-sm">
                <span className="sr-only">Search users</span>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, mobile or email…"
                  className="w-full rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white placeholder:text-white/40 outline-none transition focus:border-kred focus:ring-4 focus:ring-kred/20"
                />
              </label>
              <p className="text-sm font-semibold text-white/55">
                {list.total} {list.total === 1 ? 'result' : 'results'}
              </p>
            </div>
            {/* Phones: one card per registration (no sideways scrolling) */}
            <ul data-mobile-list className={`divide-y divide-white/5 lg:hidden ${loading ? 'opacity-50' : ''}`}>
              {list.items.map((r) => (
                <li key={r._id} className="px-5 py-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="font-bold">{r.name}</p>
                    <p className="shrink-0 text-xs text-white/50">{fmtDate(r.createdAt)}</p>
                  </div>
                  <a href={`tel:${r.mobile}`} className="flex min-h-11 items-center text-sm font-semibold tabular-nums text-white/80">{fmtMobile(r.mobile)}</a>
                  <a href={`mailto:${r.email}`} className="flex min-h-11 items-center break-all text-sm font-semibold text-white/80">{r.email}</a>
                </li>
              ))}
              {!loading && list.items.length === 0 && (
                <li className="px-5 py-14 text-center font-semibold text-white/50">
                  {query ? 'No registrations match your search.' : 'No registrations yet.'}
                </li>
              )}
            </ul>
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="text-xs uppercase tracking-[0.15em] text-white/50">
                  <tr>
                    <th scope="col" className="px-5 py-4 font-extrabold">Name</th>
                    <th scope="col" className="px-5 py-4 font-extrabold">Mobile Number</th>
                    <th scope="col" className="px-5 py-4 font-extrabold">Email Address</th>
                    <th scope="col" className="px-5 py-4 font-extrabold">Registration Date</th>
                  </tr>
                </thead>
                <tbody className={loading ? 'opacity-50' : ''}>
                  {list.items.map((r) => (
                    <tr key={r._id} className="border-t border-white/5 transition hover:bg-white/[0.04]">
                      <td className="px-5 py-4 font-bold">{r.name}</td>
                      <td className="whitespace-nowrap px-5 py-4 font-semibold tabular-nums text-white/80">{fmtMobile(r.mobile)}</td>
                      <td className="px-5 py-4 font-semibold text-white/80">{r.email}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-white/60">{fmtDate(r.createdAt)}</td>
                    </tr>
                  ))}
                  {!loading && list.items.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-5 py-16 text-center font-semibold text-white/50">
                        {query ? 'No registrations match your search.' : 'No registrations yet.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between border-t border-white/10 p-5 text-sm font-semibold">
              <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-4 transition hover:bg-white hover:text-kblack disabled:pointer-events-none disabled:opacity-30">
                ← Prev
              </button>
              <span className="text-white/60">Page {list.page} of {list.pages}</span>
              <button type="button" disabled={page >= list.pages} onClick={() => setPage((p) => p + 1)} className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-4 transition hover:bg-white hover:text-kblack disabled:pointer-events-none disabled:opacity-30">
                Next →
              </button>
            </div>
          </section>

          <aside className="rounded-3xl bg-white/[0.04] p-5 ring-1 ring-white/10" aria-label="Recent registrations">
            <h2 className="text-xs font-extrabold uppercase tracking-[0.2em] text-white/60">Recent registrations</h2>
            <ul className="mt-4 flex flex-col gap-3">
              {stats?.recent?.map((r) => (
                <li key={r._id} className="rounded-2xl bg-white/[0.05] p-4">
                  <p className="font-bold">{r.name}</p>
                  <p className="truncate text-sm text-white/60">{r.email}</p>
                  <p className="mt-1 text-xs text-white/40">{fmtDate(r.createdAt)}</p>
                </li>
              ))}
              {stats && stats.recent.length === 0 && <li className="text-sm font-semibold text-white/50">Nothing yet.</li>}
            </ul>
          </aside>
        </div>
      </main>
    </div>
  );
}
