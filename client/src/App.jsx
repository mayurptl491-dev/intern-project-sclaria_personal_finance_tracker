import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import Spinner from './components/Spinner';

// Loaded on demand so the login screen does not download the chart library.
const Dashboard = lazy(() => import('./pages/Dashboard'));

export default function App() {
  const { user, loading, error, retry, logout } = useAuth();

  if (loading) return <Spinner label="Loading your account… (a sleeping server can take a minute)" />;
  if (error) {
    return (
      <div className="grid min-h-screen place-content-center gap-3 p-4 text-center">
        <p>{error}</p>
        <button className="btn-primary" onClick={retry}>Try again</button>
        <button className="btn-ghost" onClick={logout}>Log out</button>
      </div>
    );
  }

  const guest = (page) => (user ? <Navigate to="/" replace /> : page);
  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route path="/" element={user ? <Dashboard /> : <Navigate to="/login" replace />} />
        <Route path="/login" element={guest(<AuthPage key="login" mode="login" />)} />
        <Route path="/register" element={guest(<AuthPage key="register" mode="register" />)} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
