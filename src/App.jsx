import { Component, useCallback, useEffect, useState } from 'react';
import { BRAND_EVENT, readBrandConfig } from '../brandConfig.js';
import AdminLogin from './AdminLogin.jsx';
import AdminPanel from '../Fix Compilation Error in AdminPanel.jsx';
import LandingPage from '../Growaansh Multipurpose Pvt. Ltd. Web App (2).jsx';

class AdminErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
          <div className="max-w-lg rounded-2xl border border-rose-200 bg-white p-6 text-sm text-rose-700">
            <p className="font-bold">Admin panel failed to load.</p>
            <pre className="mt-2 whitespace-pre-wrap break-words text-xs">
              {String(this.state.error?.stack || this.state.error)}
            </pre>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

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

  return (
    <AdminErrorBoundary>
      <AdminPanel onLogout={handleLogout} />
    </AdminErrorBoundary>
  );
}

export default function App() {
  const path = typeof window === 'undefined' ? '/' : window.location.pathname;
  const isAdminRoute = path === '/admin' || path.startsWith('/admin/');

  return isAdminRoute ? <AdminRoute /> : <LandingPage />;
}
