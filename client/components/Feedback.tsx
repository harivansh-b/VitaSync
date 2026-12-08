import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Sheet, T } from './kit';
import { useTheme } from './ThemeContext';

type Question = { title: string; text: string; action: string; danger?: boolean };
type Feedback = { toast: (message: string) => void; confirm: (question: Question) => Promise<boolean> };

/** Replaces Alert.alert, which does nothing on the web. */
const FeedbackContext = createContext<Feedback | null>(null);
export const useFeedback = () => useContext(FeedbackContext)!;

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [message, setMessage] = useState<{ id: number; text: string } | null>(null);
  const [question, setQuestion] = useState<Question | null>(null);
  const answer = useRef<((yes: boolean) => void) | null>(null);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 3800);
    return () => clearTimeout(timer);
  }, [message]);

  const toast = useCallback((text: string) => { setMessage({ id: Date.now(), text }); AccessibilityInfo.announceForAccessibility(text); }, []);
  const confirm = useCallback((next: Question) => new Promise<boolean>((resolve) => { answer.current?.(false); answer.current = resolve; setQuestion(next); }), []);
  const reply = (yes: boolean) => { answer.current?.(yes); answer.current = null; setQuestion(null); };
  const value = useMemo(() => ({ toast, confirm }), [toast, confirm]);

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      {message && (
        <View style={[styles.host, { bottom: insets.bottom + 92 }]} role="status">
          <Animated.View key={message.id} entering={FadeInDown.duration(180)} exiting={FadeOut.duration(160)} style={[styles.toast, { backgroundColor: colors.panel, borderColor: colors.panelLine }]}>
            <T variant="label" color="onPanel">{message.text}</T>
          </Animated.View>
        </View>
      )}
      <Sheet visible={!!question} title={question?.title ?? ''} onClose={() => reply(false)}>
        <T color="muted">{question?.text}</T>
        <Button title={question?.action ?? ''} kind={question?.danger ? 'danger' : 'primary'} onPress={() => reply(true)} />
        <Button title="Cancel" kind="quiet" onPress={() => reply(false)} />
      </Sheet>
    </FeedbackContext.Provider>
  );
}

const styles = StyleSheet.create({
  host: { position: 'absolute', left: 20, right: 20, alignItems: 'center', pointerEvents: 'none' },
  toast: { maxWidth: 480, borderRadius: 22, borderWidth: 1, paddingHorizontal: 20, paddingVertical: 12 },
});
