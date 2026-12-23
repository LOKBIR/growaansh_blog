import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock, Mail, RefreshCw, ShieldCheck } from 'lucide-react';
import { GrowaanshLogo } from '../Fix Compilation Error in AdminPanel.jsx';

export default function AdminLogin({
  isUnauthorized = false,
  authError = '',
  onAuthenticated,
  brandConfig,
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [captchaKey, setCaptchaKey] = useState(0);
  const [captchaAnswer, setCaptchaAnswer] = useState('');

  const refreshCaptcha = useCallback(() => {
    setCaptchaKey((key) => key + 1);
    setCaptchaAnswer('');
  }, []);

  useEffect(() => {
    refreshCaptcha();
  }, [refreshCaptcha]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password,
          captchaAnswer: captchaAnswer.trim(),
        }),
      });
      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error('The admin API returned an invalid response. Check that the server is running.');
      }

      if (!response.ok) {
        throw new Error(result.error || 'Sign-in failed. Please try again.');
      }

      await onAuthenticated();
    } catch (signInError) {
      console.error('Admin sign-in failed:', signInError);
      setError(
        signInError instanceof Error
          ? signInError.message
          : 'Unable to reach the admin server. Check that the API and database are running.'
      );
      refreshCaptcha();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-100 px-4 py-10">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-blue-200/50 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-emerald-200/50 blur-3xl" />

      <section className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-900/10 sm:p-9">
        <div className="mb-8 flex justify-center">
          <GrowaanshLogo isDark={false} brandConfig={brandConfig} />
        </div>

        <div className="mb-7 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0056B3]">
            <Lock className="h-3.5 w-3.5" />
            Admin access
          </span>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Sign in to your account
          </h1>
          <p className="mt-2 text-sm leading-relaxed font-black text-[#0056B3] sm:text-base">
            Use the configured admin email and password to manage the Growaansh website.
          </p>
        </div>

        {(error || authError || isUnauthorized) && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm leading-relaxed text-amber-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              {error ||
                authError ||
                (isUnauthorized
                  ? 'This account does not have admin access. Sign in with the configured admin email.'
                  : '')}
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="admin-email" className="mb-1.5 block text-sm font-semibold text-slate-800">
              Admin email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@growaansh.com"
                className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-base text-slate-900 outline-none transition focus:border-[#0056B3] focus:ring-4 focus:ring-blue-100"
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-sm font-semibold text-slate-800">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="admin-password"
                name="password"
                type={passwordVisible ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-12 text-base text-slate-900 outline-none transition focus:border-[#0056B3] focus:ring-4 focus:ring-blue-100"
              />
              <button
                type="button"
                onClick={() => setPasswordVisible((visible) => !visible)}
                aria-label={passwordVisible ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                {passwordVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="admin-captcha" className="mb-1.5 block text-sm font-semibold text-slate-800">
              Security check
            </label>
            <div className="flex flex-wrap items-center gap-2.5">
              <img
                src={`/api/auth/captcha.svg?v=${captchaKey}`}
                alt="Captcha"
                className="h-16 w-[300px] shrink-0 rounded-xl border border-slate-300 bg-slate-50"
              />
              <button
                type="button"
                onClick={refreshCaptcha}
                aria-label="Generate a new captcha"
                title="Generate a new captcha"
                className="flex h-16 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-500 transition hover:border-[#0056B3] hover:text-[#0056B3]"
              >
                <RefreshCw className="h-5 w-5" />
              </button>
              <input
                id="admin-captcha"
                name="captchaAnswer"
                type="text"
                autoComplete="off"
                required
                value={captchaAnswer}
                onChange={(event) => setCaptchaAnswer(event.target.value)}
                placeholder="Type the word and numbers"
                className="min-w-[180px] flex-1 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-lg text-slate-900 outline-none transition focus:border-[#0056B3] focus:ring-4 focus:ring-blue-100"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0056B3] px-5 py-3 text-base font-bold text-white shadow-lg shadow-blue-900/15 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-55"
          >
            <ShieldCheck className="h-4 w-4" />
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <a
          href="/"
          className="group mt-6 flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1DB954] hover:bg-[#1DB954] hover:text-white hover:shadow-lg hover:shadow-emerald-600/30"
        >
          <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" />
          Return to Growaansh website
        </a>
      </section>
    </main>
  );
}
