import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from './api';

export type Person = { id: string; name: string };
const KEY = 'vitasync.person';

let state: { ready: boolean; person: Person | null } = { ready: false, person: null };
let restoring = false;
const listeners = new Set<() => void>();

function publish(person: Person | null) {
  api.setPerson(person?.id ?? null);
  state = { ready: true, person };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!restoring) {
    restoring = true;
    AsyncStorage.getItem(KEY).then((saved) => publish(saved ? JSON.parse(saved) : null)).catch(() => publish(null));
  }
  return () => { listeners.delete(listener); };
}

/** Switch whose records the app shows. Null is the account holder. */
export function choosePerson(person: Person | null) {
  publish(person);
  (person ? AsyncStorage.setItem(KEY, JSON.stringify(person)) : AsyncStorage.removeItem(KEY)).catch(() => undefined);
}

export const usePerson = () => useSyncExternalStore(subscribe, () => state, () => state);
