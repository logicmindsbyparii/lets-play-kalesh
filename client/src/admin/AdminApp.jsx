import { useEffect, useState } from 'react';
import { api } from './api.js';
import Login from './Login.jsx';
import Dashboard from './Dashboard.jsx';

export default function AdminApp() {
  const [state, setState] = useState({ status: 'loading', email: '' });

  useEffect(() => {
    document.title = 'KALESH · Admin';
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);

    api('/me')
      .then((d) => setState({ status: 'authed', email: d.email }))
      .catch(() => setState({ status: 'anon', email: '' }));
    return () => meta.remove();
  }, []);

  if (state.status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-kblack">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-white/20 border-t-kred" aria-label="Loading" />
      </div>
    );
  }

  if (state.status === 'anon') {
    return <Login onLogin={(email) => setState({ status: 'authed', email })} />;
  }

  return <Dashboard email={state.email} onLogout={() => setState({ status: 'anon', email: '' })} />;
}
