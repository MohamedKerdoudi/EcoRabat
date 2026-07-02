import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  addPointsForDeposit,
  ensureProfile,
  getProfile,
  isVip,
  redeemReward,
} from '../lib/ecoStorage';
import { EcoRabatContext } from './EcoRabatContext';

const SESSION_USER_KEY = 'ecorabat_session_userId';

export function EcoProvider({ children }) {
  const [sessionUserId, setSessionUserId] = useState(() => {
    try {
      return localStorage.getItem(SESSION_USER_KEY) || '';
    } catch {
      return '';
    }
  });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const onStorage = () => setVersion((n) => n + 1);
    window.addEventListener('ecorabat-storage', onStorage);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('ecorabat-storage', onStorage);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const setUserId = useCallback((userId) => {
    const v = (userId || '').trim();
    if (v) localStorage.setItem(SESSION_USER_KEY, v);
    else localStorage.removeItem(SESSION_USER_KEY);
    setSessionUserId(v);
  }, []);

  const profile = useMemo(() => {
    void version;
    if (!sessionUserId) return null;
    return getProfile(sessionUserId);
  }, [sessionUserId, version]);

  const saveUserProfile = useCallback(
    (userId, displayName) => {
      ensureProfile(userId, displayName);
      setUserId(userId);
    },
    [setUserId],
  );

  const value = useMemo(
    () => ({
      sessionUserId,
      setUserId,
      profile,
      saveUserProfile,
      refresh: () => setVersion((n) => n + 1),
      getProfile,
      addPointsForDeposit,
      redeemReward,
      isVip: (p) => isVip(p ?? profile),
    }),
    [sessionUserId, setUserId, profile, saveUserProfile],
  );

  return <EcoRabatContext.Provider value={value}>{children}</EcoRabatContext.Provider>;
}
