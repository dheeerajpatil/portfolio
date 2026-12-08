import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, setCsrfToken } from '../lib/api';

type Admin = { id: number; email: string; name: string };
/** Kept in the same shape the admin pages already read (session.user.email). */
type Session = { user: Admin };

type AuthState = {
  session: Session | null;
  isAdmin: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

type SessionResponse = { authenticated: boolean; admin: Admin | null; csrfToken?: string };

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<SessionResponse>('/auth/session')
      .then((s) => { setCsrfToken(s.csrfToken ?? null); setAdmin(s.authenticated ? s.admin : null); })
      .catch(() => setAdmin(null))
      .finally(() => setLoading(false));
  }, []);

  const value: AuthState = {
    session: admin ? { user: admin } : null,
    isAdmin: admin !== null,
    loading,
    async signIn(email, password) {
      const s = await api<SessionResponse>('/auth/login', { method: 'POST', body: { email, password } });
      setCsrfToken(s.csrfToken ?? null);
      setAdmin(s.admin);
    },
    async signOut() {
      try {
        await api('/auth/logout', { method: 'POST' });
      } finally {
        setCsrfToken(null);
        setAdmin(null);
      }
    },
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
