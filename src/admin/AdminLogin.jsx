import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { useAdminAuth } from './AdminAuthProvider.jsx';
import './admin.css';

export default function AdminLogin() {
  const navigate = useNavigate();
  const {
    session,
    loading: sessionLoading,
    error: sessionError,
    retrySessionRestore,
  } = useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (sessionLoading) {
    return <AdminMessage title="Restoring session" message="Checking your secure admin session…" />;
  }

  if (session) {
    return <Navigate to="/admin" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const normalizedEmail = email.trim();
    if (!normalizedEmail || !password) {
      setError('Enter your email and password to continue.');
      return;
    }

    setSubmitting(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (signInError) {
        setError('Sign-in failed. Check your email and password, then try again.');
        return;
      }

      navigate('/admin', { replace: true });
    } catch {
      setError('Sign-in is temporarily unavailable. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="admin-login-page">
      <div className="admin-login-wrap">
        <Link className="admin-brand" to="/" aria-label="Return to the portfolio home page">
          <span className="admin-brand-mark" aria-hidden="true">PR</span>
          <span>PORTFOLIO <span className="admin-brand-divider">/</span> ADMIN</span>
        </Link>

        <section className="admin-login-card" aria-labelledby="admin-login-title">
          <p className="admin-eyebrow">PRIVATE WORKSPACE</p>
          <h1 id="admin-login-title">Welcome back.</h1>
          <p className="admin-login-intro">Sign in with your administrator account to review project inquiries.</p>

          {sessionError && (
            <div className="admin-alert" role="alert">
              <span>{sessionError}</span>
              <button className="admin-inline-action" type="button" onClick={retrySessionRestore}>
                Retry
              </button>
            </div>
          )}

          <form className="admin-login-form" onSubmit={handleSubmit}>
            <label className="admin-field">
              <span>Email address</span>
              <input
                autoComplete="username"
                autoFocus
                type="email"
                name="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>

            <label className="admin-field">
              <span>Password</span>
              <input
                autoComplete="current-password"
                type="password"
                name="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </label>

            {error && <p className="admin-form-error" role="alert">{error}</p>}

            <button className="admin-button admin-button--primary admin-login-submit" type="submit" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign in securely'}
            </button>
          </form>

          <p className="admin-login-footnote">
            Access is limited to the designated portfolio administrator.
          </p>
        </section>

        <Link className="admin-back-link" to="/">Return to portfolio</Link>
      </div>
    </main>
  );
}

function AdminMessage({ title, message }) {
  return (
    <main className="admin-login-page">
      <section className="admin-state-card" role="status">
        <p className="admin-eyebrow">PRIVATE WORKSPACE</p>
        <h1>{title}</h1>
        <p>{message}</p>
      </section>
    </main>
  );
}
