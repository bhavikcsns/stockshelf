import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, tokenStore } from '../api/client';

// Context, not Redux: only the logged-in user is shared app-wide, so a single
// provider is enough and keeps the data flow easy to follow.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true); // true while we restore a session on page load

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  // On refresh, the token survives in localStorage; ask the API who it belongs to.
  useEffect(() => {
    if (!tokenStore.get()) {
      setChecking(false);
      return;
    }
    api('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => tokenStore.clear())
      .finally(() => setChecking(false));
  }, []);

  // The API client fires this event when a request comes back 401.
  useEffect(() => {
    window.addEventListener('stockshelf:unauthorized', logout);
    return () => window.removeEventListener('stockshelf:unauthorized', logout);
  }, [logout]);

  const login = useCallback(async (email, password) => {
    const data = await api('/auth/login', { method: 'POST', body: { email, password } });
    tokenStore.set(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const data = await api('/auth/register', { method: 'POST', body: { name, email, password } });
    tokenStore.set(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  // Re-reads the account from the API, e.g. to see whether a manager has approved it.
  const refresh = useCallback(async () => {
    const data = await api('/auth/me');
    setUser(data.user);
    return data.user;
  }, []);

  const value = useMemo(
    () => ({ user, checking, login, register, logout, refresh, isManager: user?.role === 'manager' }),
    [user, checking, login, register, logout, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
