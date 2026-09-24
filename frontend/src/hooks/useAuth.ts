import { useCallback, useEffect, useState } from 'react';
import { deleteAccount, getCurrentUser, googleLoginUrl, logout, type AuthUser } from '../services/auth';

/** Sessão de conta (ADR-040) — login opcional, só pra sincronizar
 * favoritos/histórico entre aparelhos (ver `useSyncedFavorites`/
 * `useSyncedHistory` em `App.tsx`). Sem conta, nada muda: tudo continua
 * funcionando via `localStorage` (ADR-039). */
export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getCurrentUser()
      .then((result) => {
        if (!cancelled) setUser(result);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogout = useCallback(async () => {
    await logout();
    setUser(null);
  }, []);

  const handleDeleteAccount = useCallback(async () => {
    await deleteAccount();
    setUser(null);
  }, []);

  return { user, loading, loginUrl: googleLoginUrl(), logout: handleLogout, deleteAccount: handleDeleteAccount };
}
