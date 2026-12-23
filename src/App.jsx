import { useCallback, useEffect, useState } from 'react';
import { BRAND_EVENT, readBrandConfig } from '../brandConfig.js';
import AdminLogin from './AdminLogin.jsx';
import AdminPanel from '../Fix Compilation Error in AdminPanel.jsx';
import LandingPage from '../Growaansh Multipurpose Pvt. Ltd. Web App (2).jsx';

function AdminRoute() {
  const [user, setUser] = useState(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [authError, setAuthError] = useState('');
  const [brandConfig, setBrandConfig] = useState(readBrandConfig);

  const refreshSession = useCallback(async () => {
    setIsCheckingSession(true);
    try {
      const response = await fetch('/api/auth/me', { credentials: 'same-origin' });
      if (!response.ok) {
        throw new Error(`Admin session request failed (HTTP ${response.status}).`);
      }
      const result = await response.json();

      setUser(result.user);
      setAuthError('');
    } catch (error) {
      console.error('Admin session check failed:', error);
      setUser(null);
      setAuthError('Could not reach the admin API. Start PostgreSQL and the API server, then retry.');
    } finally {
      setIsCheckingSession(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  useEffect(() => {
    const handleBrandUpdate = (event) => {
      if (event.detail?.brandConfig) setBrandConfig(event.detail.brandConfig);
    };
    window.addEventListener(BRAND_EVENT, handleBrandUpdate);
    return () => window.removeEventListener(BRAND_EVENT, handleBrandUpdate);
  }, []);

  if (isCheckingSession) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
        <p role="status" className="text-sm font-semibold text-slate-600">
          Checking admin session…
        </p>
      </main>
    );
  }

  if (!user) {
    return (
      <AdminLogin
        authError={authError}
        onAuthenticated={refreshSession}
        brandConfig={brandConfig}
      />
    );
  }

  const handleLogout = useCallback(async () => {
    const response = await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'same-origin',
    });
    if (!response.ok) {
      const result = await response.json();
      throw new Error(result.error || 'Sign-out failed.');
    }
    setUser(null);
  }, []);

  return <AdminPanel onLogout={handleLogout} />;
}

export default function App() {
  const path = typeof window === 'undefined' ? '/' : window.location.pathname;
  const isAdminRoute = path === '/admin' || path.startsWith('/admin/');

  return isAdminRoute ? <AdminRoute /> : <LandingPage />;
}
