'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

// Custom event name for wallet updates
export const WALLET_UPDATE_EVENT = 'wallet:update';

export function useWalletBalance() {
  const [balance, setBalance] = useState<number | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);

  const lastSync = useRef(0);
  const syncing = useRef(false);

  const sync = useCallback(async (force = false) => {
    if (syncing.current) return;

    const now = Date.now();
    const elapsed = now - lastSync.current;

    // Avoid unnecessary fetch
    if (!force && elapsed < 8000) return; // limit 1 fetch / 8 sec

    syncing.current = true;
    setIsLoading(true);

    try {
      const res = await fetch('/api/wallet/balance', {
        method: 'GET',
        cache: 'no-store',
        credentials: 'include'
      });

      const data = await res.json();
      const next = Number(data.balance ?? 0);

      setBalance((prev) => (prev === next ? prev : next)); // 🔥 animation trigger
      lastSync.current = Date.now();
    } catch (err) {
      console.error('Wallet sync error:', err);
    } finally {
      syncing.current = false;
      setIsLoading(false);
    }
  }, []);

  // First load
  useEffect(() => {
    sync(true);
  }, [sync]);

  // Listen for bet events from sportsBook
  useEffect(() => {
    const handleWalletUpdate = () => {
      sync(true); // Force sync when bet is placed
    };

    window.addEventListener(WALLET_UPDATE_EVENT, handleWalletUpdate);

    return () => {
      window.removeEventListener(WALLET_UPDATE_EVENT, handleWalletUpdate);
    };
  }, [sync]);

  // Tab focus or wake from background
  useEffect(() => {
    const onFocus = () => sync(true);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') sync(true);
    };

    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [sync]);

  return {
    balance: balance ?? 0, // UI always gets a number
    isLoading,
    sync: () => sync(true)
  };
}
