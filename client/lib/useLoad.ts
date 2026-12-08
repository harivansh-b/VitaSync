import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { messageOf } from './api';

/** Loads when the screen comes into view, and keeps the last good data if a later load fails. `load` must be stable. */
export function useLoad<V>(load: () => Promise<V>) {
  const [data, setData] = useState<V | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const latest = useRef(0);
  const reload = useCallback(async () => {
    const run = ++latest.current;
    try {
      const next = await load();
      if (run === latest.current) { setData(next); setError(null); }
    } catch (problem) {
      if (run === latest.current) setError(messageOf(problem));
    }
  }, [load]);
  useFocusEffect(useCallback(() => { void reload(); }, [reload]));
  const onRefresh = useCallback(async () => { setRefreshing(true); await reload(); setRefreshing(false); }, [reload]);
  /** Change the data on screen, and ignore any load that started before the change. */
  const change = useCallback((update: (current: V) => V) => { latest.current++; setData((current) => (current === null ? current : update(current))); }, []);
  return { data, error, reload, change, refresh: { refreshing, onRefresh } };
}
