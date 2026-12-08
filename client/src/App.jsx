import { lazy, Suspense } from 'react';

const Landing = lazy(() => import('./Landing.jsx'));
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));

export default function App() {
  const isAdmin = window.location.pathname.replace(/\/+$/, '').startsWith('/admin');
  return (
    <Suspense fallback={<div className="fixed inset-0 bg-kblack" />}>
      {isAdmin ? <AdminApp /> : <Landing />}
    </Suspense>
  );
}
