'use client';

import { useState, useCallback, useEffect } from 'react';

const HISTORY_KEY = 'solscope_analysis_history';
const MAX_ENTRIES = 20;

export interface HistoryEntry {
  address: string;
  type: 'wallet' | 'token';
  riskLevel: string;
  timestamp: number;
  holderCount: number;
}

function loadHistory(): HistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function persistHistory(entries: HistoryEntry[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
  } catch {
    // Storage full or unavailable
  }
}

export function useHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  const addEntry = useCallback((entry: HistoryEntry) => {
    setHistory((prev) => {
      // Remove existing entry for same address
      const filtered = prev.filter((e) => e.address !== entry.address);
      // Prepend new entry and cap at MAX_ENTRIES
      const updated = [entry, ...filtered].slice(0, MAX_ENTRIES);
      persistHistory(updated);
      return updated;
    });
  }, []);

  const removeEntry = useCallback((address: string) => {
    setHistory((prev) => {
      const updated = prev.filter((e) => e.address !== address);
      persistHistory(updated);
      return updated;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    persistHistory([]);
  }, []);

  return { history, addEntry, removeEntry, clearHistory };
}
