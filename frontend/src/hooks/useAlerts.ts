'use client';

import { useState, useCallback, useEffect } from 'react';

const ALERTS_KEY = 'solscope_alerts';

export interface Alert {
  id: string;
  address: string;
  type: 'whale_movement' | 'concentration_change';
  threshold: number;
  createdAt: number;
  active: boolean;
}

function loadAlerts(): Alert[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(ALERTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function persistAlerts(alerts: Alert[]) {
  try {
    localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));
  } catch {
    // Storage full or unavailable
  }
}

export function useAlerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    setAlerts(loadAlerts());
  }, []);

  const addAlert = useCallback((alert: Omit<Alert, 'id' | 'createdAt' | 'active'>) => {
    const newAlert: Alert = {
      ...alert,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      active: true,
    };
    setAlerts((prev) => {
      const updated = [newAlert, ...prev];
      persistAlerts(updated);
      return updated;
    });
  }, []);

  const removeAlert = useCallback((id: string) => {
    setAlerts((prev) => {
      const updated = prev.filter((a) => a.id !== id);
      persistAlerts(updated);
      return updated;
    });
  }, []);

  const toggleAlert = useCallback((id: string) => {
    setAlerts((prev) => {
      const updated = prev.map((a) => (a.id === id ? { ...a, active: !a.active } : a));
      persistAlerts(updated);
      return updated;
    });
  }, []);

  return { alerts, addAlert, removeAlert, toggleAlert };
}
