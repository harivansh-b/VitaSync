import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const LANGUAGES = [
  { value: 'English', label: 'English', speech: 'en-IN' }, { value: 'Hindi', label: 'हिन्दी', speech: 'hi-IN' }, { value: 'Tamil', label: 'தமிழ்', speech: 'ta-IN' },
  { value: 'Telugu', label: 'తెలుగు', speech: 'te-IN' }, { value: 'Bengali', label: 'বাংলা', speech: 'bn-IN' }, { value: 'Marathi', label: 'मराठी', speech: 'mr-IN' }, { value: 'Gujarati', label: 'ગુજરાતી', speech: 'gu-IN' },
] as const;
export type Language = (typeof LANGUAGES)[number]['value'];
export type Prefs = { speakReplies: boolean; reminders: boolean; language: Language };

const KEY = 'vitasync.prefs';
const defaults: Prefs = { speakReplies: false, reminders: false, language: 'English' };
const PrefsContext = createContext<{ prefs: Prefs; ready: boolean; setPref: <K extends keyof Prefs>(key: K, value: Prefs[K]) => void } | null>(null);
export const usePrefs = () => useContext(PrefsContext)!;

export function PrefsProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setPrefs] = useState(defaults);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((saved) => { if (saved) setPrefs({ ...defaults, ...JSON.parse(saved) }); }).catch(() => undefined).finally(() => setReady(true));
  }, []);
  useEffect(() => { if (ready) AsyncStorage.setItem(KEY, JSON.stringify(prefs)).catch(() => undefined); }, [prefs, ready]);
  const value = useMemo(() => ({ prefs, ready, setPref: <K extends keyof Prefs>(key: K, next: Prefs[K]) => setPrefs((current) => ({ ...current, [key]: next })) }), [prefs, ready]);
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}
