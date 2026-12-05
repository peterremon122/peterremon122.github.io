import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { useAdminAuth } from './AdminAuthProvider.jsx';
import LeadsCRM from './LeadsCRM.jsx';
import './admin.css';

export default function AdminArea() {
  const location = useLocation();
  const {
    session,
    loading: sessionLoading,
    error: sessionError,
    retrySessionRestore,
    signOut,
  } = useAdminAuth();
  const [membership, setMembership] = useState(null);
  const [membershipRetry, setMembershipRetry] = useState(0);
  const [signOutError, setSignOutError] = useState('');

  const userId = session?.user?.id;

  useEffect(() => {
    if (!userId) {
      return undefined;
    }

    let active = true;
    setMembership({ userId, status: 'checking' });

    supabase.rpc('is_portfolio_admin')
      .then(({ data, error }) => {
        if (!active) {
          return;
        }
        if (error || typeof data !== 'boolean') {
          setMembership({ userId, status: 'error' });
          return;
        }
        setMembership({ userId, status: data ? 'allowed' : 'denied' });
      })
      .catch(() => {
        if (active) {
          setMembership({ userId, status: 'error' });
        }
      });

    return () => {
      active = false;
    };
  }, [userId, membershipRetry]);

  async function handleSignOut() {
    setSignOutError('');
    try {
      await signOut();
    } catch {
      setSignOutError('Sign-out could not be completed. Please try again.');
    }
  }

  if (sessionLoading) {
    return <AdminState title="Restoring session" message="Checking your secure admin session…" />;
  }

  if (sessionError) {
    return (
      <AdminState
        title="Session unavailable"
        message={sessionError}
        actionLabel="Retry session check"
        onAction={retrySessionRestore}
      />
    );
  }

  if (!session) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (!membership || membership.userId !== userId || membership.status === 'checking') {
    return <AdminState title="Verifying access" message="Confirming administrator access…" />;
  }

  if (membership.status === 'error') {
    return (
      <AdminState
        title="Access could not be verified"
        message="The administrator allowlist could not be checked. No lead data has been loaded."
        actionLabel="Retry verification"
        onAction={() => setMembershipRetry((current) => current + 1)}
        secondaryLabel="Sign out"
        onSecondary={handleSignOut}
        error={signOutError}
      />
    );
  }

  if (membership.status === 'denied') {
    return (
      <AdminState
        title="Access denied"
        message="This account is not authorized to view portfolio inquiries."
        actionLabel="Sign out"
        onAction={handleSignOut}
        error={signOutError}
      />
    );
  }

  return <LeadsCRM session={session} onSignOut={handleSignOut} signOutError={signOutError} />;
}

function AdminState({
  title,
  message,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondary,
  error,
}) {
  return (
    <main className="admin-state-page">
      <section className="admin-state-card" aria-labelledby="admin-state-title">
        <p className="admin-eyebrow">PRIVATE WORKSPACE</p>
        <h1 id="admin-state-title">{title}</h1>
        <p>{message}</p>
        {error && <p className="admin-form-error" role="alert">{error}</p>}
        {actionLabel && (
          <div className="admin-state-actions">
            <button className="admin-button admin-button--primary" type="button" onClick={onAction}>
              {actionLabel}
            </button>
            {secondaryLabel && (
              <button className="admin-button admin-button--quiet" type="button" onClick={onSecondary}>
                {secondaryLabel}
              </button>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
