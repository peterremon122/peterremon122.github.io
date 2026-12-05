import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase.js';

const AdminAuthContext = createContext(null);

export default function AdminAuthProvider({ children }) {
  const [authState, setAuthState] = useState({
    session: null,
    loading: true,
    error: null,
  });
  const [restoreAttempt, setRestoreAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    let authEventVersion = 0;
    const initialEventVersion = authEventVersion;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventVersion += 1;
      if (active) {
        setAuthState({ session, loading: false, error: null });
      }
    });

    supabase.auth.getSession()
      .then(({ data, error }) => {
        if (!active || authEventVersion !== initialEventVersion) {
          return;
        }

        setAuthState({
          session: data.session,
          loading: false,
          error: error ? 'Your session could not be restored. Please retry.' : null,
        });
      })
      .catch(() => {
        if (active && authEventVersion === initialEventVersion) {
          setAuthState({
            session: null,
            loading: false,
            error: 'Your session could not be restored. Please retry.',
          });
        }
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [restoreAttempt]);

  const retrySessionRestore = useCallback(() => {
    setAuthState((current) => ({ ...current, loading: true, error: null }));
    setRestoreAttempt((current) => current + 1);
  }, []);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw error;
    }
  }, []);

  const value = useMemo(() => ({
    ...authState,
    retrySessionRestore,
    signOut,
  }), [authState, retrySessionRestore, signOut]);

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider.');
  }
  return context;
}
