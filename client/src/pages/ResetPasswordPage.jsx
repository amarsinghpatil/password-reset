import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function ResetPasswordPage() {
  const params = useParams();
  const token = params.token;

  // Token verification state on mount
  const [isVerifying, setIsVerifying] = useState(true);
  const [isTokenValid, setIsTokenValid] = useState(false);

  // New password form state and submission feedback
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Verify the reset token with GET /api/auth/reset-password/:token before rendering the form
  useEffect(function () {
    let isMounted = true;

    async function verifyResetToken() {
      setIsVerifying(true);
      setIsTokenValid(false);
      setErrorMessage(null);

      try {
        const response = await fetch(`${API_URL}/api/auth/reset-password/${token}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Invalid or expired password reset link');
        }

        if (isMounted) {
          setIsTokenValid(true);
        }
      } catch (error) {
        if (isMounted) {
          setIsTokenValid(false);
          setErrorMessage(error.message || 'Invalid or expired password reset link');
        }
      } finally {
        if (isMounted) {
          setIsVerifying(false);
        }
      }
    }

    if (token) {
      verifyResetToken();
    } else {
      setIsVerifying(false);
      setIsTokenValid(false);
      setErrorMessage('Missing password reset token');
    }

    return function () {
      isMounted = false;
    };
  }, [token]);

  // Validate matching passwords and submit the new password to POST /api/auth/reset-password/:token
  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/reset-password/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Password reset failed');
      }

      setSuccessMessage(data.message);
      setPassword('');
      setConfirmPassword('');
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      {/* Page header with shield-check icon */}
      <div className="mb-6">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/10 text-blue-400 mb-3">
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-white mb-1">Reset Password</h1>
        <p className="text-sm text-slate-400">Enter your new password below.</p>
      </div>

      {/* Loading state while verifying the token */}
      {isVerifying ? (
        <div className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-950/70 p-4 text-sm text-slate-300">
          <svg className="h-5 w-5 animate-spin text-blue-400 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v3a5 5 0 0 0-5 5H4z" />
          </svg>
          <span>Verifying reset link...</span>
        </div>
      ) : null}

      {/* Invalid or expired token: hide the form and show error banner with recovery links */}
      {!isVerifying && !isTokenValid ? (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
            <svg className="h-5 w-5 shrink-0 text-red-400 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{errorMessage || 'Invalid or expired password reset link.'}</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-sm">
            <Link
              to="/forgot-password"
              className="text-blue-400 hover:text-blue-300 focus-visible:outline-2 focus-visible:outline-blue-500 rounded"
            >
              Request a new reset link
            </Link>
            <Link
              to="/login"
              className="text-slate-400 hover:text-slate-200 focus-visible:outline-2 focus-visible:outline-blue-500 rounded"
            >
              Back to Sign In
            </Link>
          </div>
        </div>
      ) : null}

      {/* Valid token: render alerts and password reset form */}
      {!isVerifying && isTokenValid ? (
        <>
          {errorMessage ? (
            <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
              <svg className="h-5 w-5 shrink-0 text-red-400 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{errorMessage}</span>
            </div>
          ) : null}

          {successMessage ? (
            <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-300">
              <svg className="h-5 w-5 shrink-0 text-emerald-400 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              <span>
                {successMessage}{' '}
                <Link to="/login" className="underline font-semibold text-emerald-200">
                  Go to Sign In
                </Link>
              </span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="new-password" className="block text-sm font-medium text-slate-300 mb-1">
                New Password (min 6 chars)
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-500">
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <input
                  id="new-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={function (e) { setPassword(e.target.value); }}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 pl-10 pr-3 py-2 text-slate-100 focus-visible:outline-2 focus-visible:outline-blue-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="confirm-password" className="block text-sm font-medium text-slate-300 mb-1">
                Confirm New Password
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-500">
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <input
                  id="confirm-password"
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={function (e) { setConfirmPassword(e.target.value); }}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 pl-10 pr-3 py-2 text-slate-100 focus-visible:outline-2 focus-visible:outline-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-blue-400"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              {isLoading ? 'Updating password...' : 'Update Password'}
            </button>
          </form>
        </>
      ) : null}
    </div>
  );
}
