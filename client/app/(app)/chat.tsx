import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View, type TextStyle } from 'react-native';
import * as Speech from 'expo-speech';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useFeedback } from '@/components/Feedback';
import { Header, Icon, IconButton, Loaded, Notice, T, Tap } from '@/components/kit';
import { useTheme } from '@/components/ThemeContext';
import { api, messageOf } from '@/lib/api';
import { LANGUAGES, usePrefs } from '@/lib/prefs';
import { useLoad } from '@/lib/useLoad';
import { useVoice } from '@/lib/useVoice';

type Message = { id: string; role: 'user' | 'assistant'; content: string; urgent?: boolean };
const prompts = ['How can I sleep better?', 'What should I ask my doctor at a check-up?', 'Which foods help lower blood pressure?'];

export default function ChatScreen() {
  const { colors } = useTheme();
  const { toast, confirm } = useFeedback();
  const { prefs, setPref } = usePrefs();
  const reduced = useReducedMotion();
  const state = useLoad<Message[]>(api.chatHistory);
  const { change } = state;
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [focused, setFocused] = useState(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const count = state.data?.length ?? 0;
  const sent = useRef(0);

  useEffect(() => { const timer = setTimeout(() => scroll.current?.scrollToEnd({ animated: !reduced }), 60); return () => clearTimeout(timer); }, [count, sending, reduced]);
  useEffect(() => () => { void Speech.stop(); }, []);

  const send = async (text: string) => {
    const question = text.trim();
    if (!question || sending || !state.data) return;
    const id = `sent-${++sent.current}`;
    setDraft(''); setSending(true);
    void Speech.stop();
    change((list) => [...list, { id, role: 'user', content: question }]);
    try {
      const answer = await api.chat(question, prefs.language);
      change((list) => [...list, { id: `${id}-reply`, role: 'assistant', content: answer.reply, urgent: answer.urgent }]);
      if (prefs.speakReplies) Speech.speak(answer.reply, { language: LANGUAGES.find((item) => item.value === prefs.language)?.speech });
    } catch (error) {
      // Put the question back in the box so it isn't lost.
      change((list) => list.filter((item) => item.id !== id));
      setDraft(question);
      toast(messageOf(error));
    }
    setSending(false);
  };
  const clear = async () => {
    if (!(await confirm({ title: 'Clear this conversation?', text: 'Vita Bot will forget what you talked about. You can’t undo it.', action: 'Clear conversation', danger: true }))) return;
    try { await api.clearChat(); change(() => []); } catch (error) { toast(messageOf(error)); }
  };
  const heard = useCallback((text: string) => setDraft((current) => (current ? `${current} ${text}` : text)), []);
  const voice = useVoice(prefs.language, heard, toast);
  const toggleSpeech = () => { if (prefs.speakReplies) void Speech.stop(); toast(prefs.speakReplies ? 'Replies won’t be read aloud' : 'Replies will be read aloud'); setPref('speakReplies', !prefs.speakReplies); };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.top}>
        <Header title="Ask Vita Bot" actions={<>
          <IconButton icon={prefs.speakReplies ? 'volume-high' : 'volume-off'} label={prefs.speakReplies ? 'Stop reading replies aloud' : 'Read replies aloud'} onPress={toggleSpeech} color={prefs.speakReplies ? 'primary' : 'muted'} />
          {count > 0 && <IconButton icon="trash-can-outline" label="Clear conversation" onPress={clear} color="muted" disabled={sending} />}
        </>} />
      </View>
      <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={styles.messages} keyboardShouldPersistTaps="handled">
        <Loaded state={state}>
          {(messages) => (
            <>
              {messages.length === 0 && (
                <View style={{ gap: 10 }}>
                  <T color="muted">Ask a general health question. Answers take your health details and medicines into account.</T>
                  {prompts.map((prompt) => <Tap key={prompt} onPress={() => send(prompt)} style={[styles.prompt, { borderColor: colors.border, backgroundColor: colors.card }]}><T variant="label" style={{ flex: 1 }}>{prompt}</T><Icon name="arrow-up" size={18} color={colors.primary} /></Tap>)}
                </View>
              )}
              {messages.map((item) => (
                <Animated.View key={item.id} entering={reduced ? undefined : FadeInDown.duration(180)} style={item.role === 'user' ? styles.mine : styles.theirs}>
                  {item.urgent ? <Notice tone="danger" icon="phone-alert-outline">{item.content}</Notice>
                    : item.role === 'user' ? <View style={[styles.bubble, { backgroundColor: colors.primary }]}><T color="onPrimary" selectable>{item.content}</T></View>
                      : <T selectable>{item.content}</T>}
                </Animated.View>
              ))}
            </>
          )}
        </Loaded>
        {sending && <View style={styles.thinking} role="status"><ActivityIndicator size="small" color={colors.primary} /><T variant="small" color="muted">Vita Bot is thinking</T></View>}
      </ScrollView>
      <View style={styles.bottom}>
        <View style={[styles.composer, { backgroundColor: colors.card, borderColor: focused ? colors.primary : colors.outline }]}>
          {voice.state === 'working' ? <View style={styles.wait}><ActivityIndicator size="small" color={colors.primary} accessibilityLabel="Turning speech into text" /></View>
            : <IconButton icon={voice.state === 'recording' ? 'stop' : 'microphone-outline'} label={voice.state === 'recording' ? 'Stop recording' : 'Speak your question'} onPress={voice.toggle} color={voice.state === 'recording' ? 'onDanger' : 'primary'} background={voice.state === 'recording' ? 'danger' : undefined} />}
          <TextInput
            value={draft} onChangeText={setDraft} multiline maxLength={2000} accessibilityLabel="Your question" placeholder={voice.state === 'recording' ? 'Listening. Tap stop when you’re done' : 'Ask a health question'} placeholderTextColor={colors.muted}
            onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} style={[styles.input, Platform.OS === 'web' && webInput, { color: colors.text }]}
            onKeyPress={(event) => {
              const key = event.nativeEvent as unknown as KeyboardEvent;
              if (Platform.OS === 'web' && key.key === 'Enter' && !key.shiftKey && !key.isComposing) { event.preventDefault(); void send(draft); }
            }}
          />
          <IconButton icon="arrow-up" label="Send" onPress={() => send(draft)} disabled={!draft.trim() || sending} color="onPrimary" background="primary" />
        </View>
        <T variant="small" color="muted" style={styles.disclaimer}>Not medical advice. In an emergency call 112.</T>
      </View>
    </KeyboardAvoidingView>
  );
}

const webInput = { outlineStyle: 'none', fieldSizing: 'content' } as unknown as TextStyle;
const column = { width: '100%', maxWidth: 720, alignSelf: 'center' } as const;
const styles = StyleSheet.create({
  top: { ...column, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 8 },
  messages: { ...column, flexGrow: 1, paddingHorizontal: 20, paddingVertical: 12, gap: 18 },
  mine: { alignItems: 'flex-end' },
  theirs: { paddingRight: 20 },
  bubble: { maxWidth: '85%', borderRadius: 20, borderBottomRightRadius: 6, paddingHorizontal: 16, paddingVertical: 11 },
  prompt: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 16, paddingHorizontal: 16, minHeight: 50, paddingVertical: 10 },
  thinking: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  bottom: { ...column, paddingHorizontal: 20, paddingBottom: 12, paddingTop: 6, gap: 8 },
  composer: { flexDirection: 'row', alignItems: 'flex-end', borderWidth: 1, borderRadius: 28, padding: 5 },
  input: { flex: 1, minWidth: 0, minHeight: 44, maxHeight: 140, fontFamily: 'SpaceGrotesk-Regular', fontSize: 16, lineHeight: 22, paddingVertical: 11, paddingHorizontal: 6 },
  wait: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  disclaimer: { textAlign: 'center', fontSize: 12, lineHeight: 16 },
});
