import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { clearSession, loadSession, login as apiLogin } from './api';

const AuthContext = createContext({ session: null, login: async () => {}, logout: () => {} });

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession);

  useEffect(() => {
    const onSignedOut = () => setSession(null);
    const onStorage = () => setSession(loadSession());
    window.addEventListener('admin:signed-out', onSignedOut);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('admin:signed-out', onSignedOut);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  // Sign out when the token expires while the tab is open.
  useEffect(() => {
    if (!session) return undefined;
    const t = setTimeout(clearSession, Math.max(0, session.expiresAt - Date.now()));
    return () => clearTimeout(t);
  }, [session]);

  const login = useCallback(async (email, password) => setSession(await apiLogin(email, password)), []);

  return <AuthContext.Provider value={{ session, login, logout: clearSession }}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
