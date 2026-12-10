import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder } from 'expo-audio';
import { api, ApiError } from './api';
import type { Language } from './prefs';

const LIMIT_MS = 60_000;

/** Records speech and returns its text. Recording stops by itself after a minute. */
export function useVoice(language: Language, onText: (text: string) => void, onError: (message: string) => void) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [state, setState] = useState<'idle' | 'recording' | 'working'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const stop = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setState('working');
    try {
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      if (!recorder.uri) throw new Error('No recording');
      const text = await api.transcribe(recorder.uri, Platform.OS === 'web' ? 'voice.webm' : 'voice.m4a', language);
      if (text) onText(text); else onError('I didn’t hear anything. Try again a little closer to the microphone.');
    } catch (error) { onError(error instanceof ApiError ? error.message : 'Could not record that. Please try again.'); }
    setState('idle');
  }, [language, onError, onText, recorder]);

  const start = useCallback(async () => {
    try {
      if (!(await requestRecordingPermissionsAsync()).granted) return onError('Allow the microphone in your settings to speak a question.');
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setState('recording');
      timer.current = setTimeout(() => void stop(), LIMIT_MS);
    } catch { setState('idle'); onError('The microphone isn’t available.'); }
  }, [onError, recorder, stop]);

  return { state, toggle: () => { if (state === 'idle') void start(); else if (state === 'recording') void stop(); } };
}
