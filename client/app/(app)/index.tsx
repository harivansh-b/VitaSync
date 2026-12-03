import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator, Alert, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import * as Speech from 'expo-speech';
import { api, type Document, type HealthProfile, type HealthScore, type Medication } from '@/lib/api';

type Message = { id: string; role: 'user' | 'assistant'; text: string; time: string };

const fallbackReply = (message: string) => {
  const lower = message.toLowerCase();
  if (lower.includes('pile') || lower.includes('hemorrhoid')) return 'Common hemorrhoid symptoms can include bright-red bleeding, itching, discomfort, or a lump. Persistent bleeding, severe pain, black stools, or new symptoms should be assessed by a clinician.';
  if (lower.includes('chest pain') || lower.includes("can't breathe")) return 'This may be an emergency. Call your local emergency number now or go to the nearest emergency department. Do not rely on this chat for urgent care.';
  return 'I can share general health information and help you organize your health records. Tell me what you are experiencing, how long it has been present, and whether you have any warning signs.';
};

const currentTime = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const quickPrompts = ['How can I improve my sleep?', 'Help me track a medication', 'What should I prepare for my doctor?'];

export default function VitaBotScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const contentPadding = Math.max(16, Math.min(30, width * 0.055));
  const titleSize = Math.max(24, Math.min(32, width * 0.075));
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speakReplies, setSpeakReplies] = useState(true);
  const [profile, setProfile] = useState<HealthProfile | null>(null);
  const [score, setScore] = useState<HealthScore | null>(null);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [consultations, setConsultations] = useState<Document[]>([]);
  const scrollRef = useRef<any>(null);
  const [messages, setMessages] = useState<Message[]>([
    { id: 'welcome', role: 'assistant', text: 'Hi, I’m Vita Bot. I can help with general health information, medication tracking, and your health records. What would you like to know?', time: currentTime() },
  ]);

  useEffect(() => { scrollRef.current?.scrollToEnd({ animated: true }); }, [messages, isSending]);
  useEffect(() => {
    Promise.all([api.getProfile(), api.getHealthScore(), api.listMedications(), api.listDocuments('consultation')])
      .then(([nextProfile, nextScore, nextMedications, nextConsultations]) => { setProfile(nextProfile); setScore(nextScore); setMedications(nextMedications); setConsultations(nextConsultations); })
      .catch(() => undefined);
  }, []);

  const handleSendMessage = async () => {
    const trimmed = message.trim();
    if (!trimmed || isSending) return;
    setMessages((current) => [...current, { id: `${Date.now()}-user`, role: 'user', text: trimmed, time: currentTime() }]);
    setMessage('');
    setIsSending(true);
    let reply = fallbackReply(trimmed);
    try { reply = (await api.chat(trimmed)).reply; } catch (error) { console.warn('API unavailable; using local safety fallback.', error); }
    setMessages((current) => [...current, { id: `${Date.now()}-assistant`, role: 'assistant', text: reply, time: currentTime() }]);
    setIsSending(false);
    if (speakReplies) Speech.speak(reply, { rate: 0.95 });
  };

  const toggleVoiceOutput = () => setSpeakReplies((enabled) => { const next = !enabled; if (!next) Speech.stop(); return next; });
  const handleVoiceInput = () => {
    if (Platform.OS !== 'web') {
      Alert.alert('Voice input', 'Voice output is enabled. Native speech-to-text will be connected to the Groq transcription endpoint next.');
      return;
    }
    const browser = globalThis as typeof globalThis & { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any };
    const Recognition = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
    if (!Recognition) {
      Alert.alert('Voice input unavailable', 'This browser does not expose speech recognition.');
      return;
    }
    const recognition = new Recognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognition.onresult = (event: any) => setMessage(event.results[0][0].transcript);
    recognition.start();
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={[styles.header, { paddingHorizontal: contentPadding, paddingTop: Math.max(18, width * 0.06) }]}>
        <View style={styles.logoIcon}><Text style={styles.logoText}>🏥</Text></View>
        <View style={styles.headerCopy}><Text style={[styles.title, { fontSize: titleSize }]}>Good to see you{profile?.name ? `, ${profile.name.split(' ')[0]}` : ''}</Text><Text style={styles.subtitle}>Your health companion for today</Text></View>
        <TouchableOpacity style={[styles.voiceToggle, speakReplies && styles.voiceToggleActive]} onPress={toggleVoiceOutput}><Text style={styles.voiceIcon}>{speakReplies ? '🔊' : '🔇'}</Text></TouchableOpacity>
      </View>
      <ScrollView ref={scrollRef} style={styles.chatArea} contentContainerStyle={[styles.messages, { paddingHorizontal: contentPadding }]} showsVerticalScrollIndicator={false}>
        <View style={styles.dashboardIntro}><View><Text style={styles.dashboardEyebrow}>TODAY’S OVERVIEW</Text><Text style={styles.dashboardTitle}>Your health at a glance</Text></View><Text style={styles.dashboardDate}>{new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</Text></View>
        <View style={styles.scoreCard}><View style={styles.scoreRing}><Text style={styles.scoreNumber}>{score?.score ?? '—'}</Text><Text style={styles.scoreOutOf}>/100</Text></View><View style={styles.scoreCopy}><Text style={styles.scoreTitle}>{score?.status ?? 'Health score'}</Text><Text style={styles.scoreText}>Based on your latest health details. Keep your profile up to date.</Text><TouchableOpacity onPress={() => router.push('/healthDetails')}><Text style={styles.cardLink}>Review details →</Text></TouchableOpacity></View></View>
        <View style={styles.metricGrid}><TouchableOpacity style={styles.metricCard} onPress={() => router.push('/medication')}><Text style={styles.metricIcon}>💊</Text><Text style={styles.metricValue}>{medications.filter((med) => !med.taken).length}</Text><Text style={styles.metricLabel}>medications due</Text></TouchableOpacity><TouchableOpacity style={styles.metricCard} onPress={() => router.push('/healthDetails')}><Text style={styles.metricIcon}>♥</Text><Text style={styles.metricValue}>{profile?.heart_rate ?? '—'}</Text><Text style={styles.metricLabel}>heart rate bpm</Text></TouchableOpacity><TouchableOpacity style={styles.metricCard} onPress={() => router.push('/consultation')}><Text style={styles.metricIcon}>🩺</Text><Text style={styles.metricValue}>{consultations.length}</Text><Text style={styles.metricLabel}>consultations</Text></TouchableOpacity></View>
        <TouchableOpacity style={styles.assistantCta} onPress={() => setMessage('Help me understand my health today')}><View style={styles.assistantIcon}><Text>✨</Text></View><View style={styles.assistantCopy}><Text style={styles.assistantTitle}>Ask Vita Bot</Text><Text style={styles.assistantText}>Get a clear, educational next step</Text></View><Text style={styles.assistantArrow}>→</Text></TouchableOpacity>
        <View style={styles.safetyBanner}><Text style={styles.safetyText}>Educational guidance only. For emergencies, contact local emergency services.</Text></View>
        {messages.length === 1 && <View style={styles.quickStart}><Text style={styles.quickTitle}>Start with a question</Text><View style={styles.quickRow}>{quickPrompts.map((prompt) => <TouchableOpacity key={prompt} style={styles.quickChip} onPress={() => setMessage(prompt)}><Text style={styles.quickText}>{prompt}</Text></TouchableOpacity>)}</View></View>}
        {messages.map((item) => (
          <View key={item.id} style={item.role === 'user' ? styles.userMsg : styles.botMsg}>
            {item.role === 'assistant' && <View style={styles.botAvatar}><Text>🤖</Text></View>}
            <View style={item.role === 'user' ? styles.userContent : styles.botContent}>
              <View style={item.role === 'user' ? styles.userBubble : styles.botBubble}><Text style={item.role === 'user' ? styles.userText : styles.botText}>{item.text}</Text></View>
              <Text style={styles.time}>{item.time}</Text>
            </View>
          </View>
        ))}
        {isSending && <View style={styles.typing}><ActivityIndicator size="small" color="#0F766E" /><Text style={styles.typingText}>Vita Bot is thinking…</Text></View>}
      </ScrollView>
      <View style={styles.inputContainer}>
        <TouchableOpacity style={[styles.attachBtn, isListening && styles.listeningBtn]} onPress={handleVoiceInput}><Text style={styles.attachIcon}>{isListening ? '⏺️' : '🎙️'}</Text></TouchableOpacity>
        <View style={styles.inputWrapper}><TextInput style={styles.input} placeholder="Ask a health question..." placeholderTextColor="#94a3b8" value={message} onChangeText={setMessage} multiline maxLength={2000} /></View>
        <TouchableOpacity style={[styles.sendBtn, message.trim() && styles.sendBtnActive]} onPress={handleSendMessage} disabled={!message.trim() || isSending}><Text style={styles.sendIcon}>➤</Text></TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F8F7' },
  header: { backgroundColor: '#EAF5F2', paddingBottom: 16, flexDirection: 'row', alignItems: 'center', borderBottomLeftRadius: 24, borderBottomRightRadius: 24, shadowColor: '#12343B', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 4 },
  logoIcon: { width: 42, height: 42, backgroundColor: '#0F766E', borderRadius: 21, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  logoText: { fontSize: 20 }, headerCopy: { flex: 1 }, title: { fontSize: 23, fontWeight: 'bold', color: '#19383D', letterSpacing: -0.3 }, subtitle: { fontSize: 12, color: '#5D777A', marginTop: 3 },
  voiceToggle: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#e2e8f0', alignItems: 'center', justifyContent: 'center' }, voiceToggleActive: { backgroundColor: '#dbeafe' }, voiceIcon: { fontSize: 18 },
  chatArea: { flex: 1 }, messages: { paddingTop: 18, gap: 16, paddingBottom: 28 }, dashboardIntro: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 2 }, dashboardEyebrow: { color: '#0F766E', fontSize: 10, fontWeight: '800', letterSpacing: 1.3 }, dashboardTitle: { color: '#19383D', fontSize: 19, fontWeight: '800', marginTop: 4 }, dashboardDate: { color: '#6D8587', fontSize: 11 }, scoreCard: { backgroundColor: '#0F766E', borderRadius: 20, padding: 18, flexDirection: 'row', alignItems: 'center' }, scoreRing: { width: 76, height: 76, borderRadius: 38, borderWidth: 7, borderColor: '#83D4C8', justifyContent: 'center', alignItems: 'center', marginRight: 15 }, scoreNumber: { color: '#FFFFFF', fontSize: 25, fontWeight: '800' }, scoreOutOf: { color: '#CBEDE7', fontSize: 10, marginTop: -3 }, scoreCopy: { flex: 1 }, scoreTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' }, scoreText: { color: '#D9F2EE', fontSize: 12, lineHeight: 17, marginTop: 4 }, cardLink: { color: '#FFFFFF', fontSize: 12, fontWeight: '800', marginTop: 9 }, metricGrid: { flexDirection: 'row', gap: 9 }, metricCard: { flex: 1, minWidth: 0, backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#DCE8E6', padding: 12 }, metricIcon: { fontSize: 17, marginBottom: 8 }, metricValue: { color: '#19383D', fontSize: 20, fontWeight: '800' }, metricLabel: { color: '#6D8587', fontSize: 10, lineHeight: 14, marginTop: 2 }, assistantCta: { backgroundColor: '#EAF5F2', borderRadius: 16, padding: 13, flexDirection: 'row', alignItems: 'center' }, assistantIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center', marginRight: 10 }, assistantCopy: { flex: 1 }, assistantTitle: { color: '#19383D', fontSize: 14, fontWeight: '800' }, assistantText: { color: '#6D8587', fontSize: 11, marginTop: 3 }, assistantArrow: { color: '#0F766E', fontSize: 22, fontWeight: '800' }, safetyBanner: { backgroundColor: '#FFF8ED', borderColor: '#F6D9AA', borderWidth: 1, borderRadius: 14, padding: 12 }, safetyText: { color: '#8D5B1A', fontSize: 11, lineHeight: 16 }, quickStart: { paddingTop: 2 }, quickTitle: { color: '#19383D', fontSize: 14, fontWeight: '800', marginBottom: 9 }, quickRow: { gap: 8 }, quickChip: { alignSelf: 'flex-start', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#CFE2DE', borderRadius: 14, paddingHorizontal: 13, paddingVertical: 10 }, quickText: { color: '#0F766E', fontSize: 12, fontWeight: '700' },
  userMsg: { alignItems: 'flex-end' }, userContent: { maxWidth: '82%', alignItems: 'flex-end' }, userBubble: { backgroundColor: '#0F766E', padding: 13, borderRadius: 16, borderTopRightRadius: 5, shadowColor: '#0F766E', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.18, shadowRadius: 6, elevation: 2 }, userText: { fontSize: 14, color: '#fff', lineHeight: 21 },
  botMsg: { flexDirection: 'row', alignItems: 'flex-start', gap: 9 }, botAvatar: { width: 34, height: 34, backgroundColor: '#D7F1ED', borderRadius: 17, justifyContent: 'center', alignItems: 'center', marginTop: 4 }, botContent: { flex: 1 }, botBubble: { backgroundColor: '#fff', padding: 14, borderRadius: 16, borderTopLeftRadius: 5, borderWidth: 1, borderColor: '#DCE8E6', shadowColor: '#12343B', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 }, botText: { fontSize: 14, color: '#315156', lineHeight: 21 }, time: { fontSize: 10, color: '#82999A', marginTop: 5, marginHorizontal: 6 }, typing: { flexDirection: 'row', alignItems: 'center', gap: 8, marginLeft: 43 }, typingText: { color: '#5D777A', fontSize: 12 },
  inputContainer: { flexDirection: 'row', alignItems: 'flex-end', backgroundColor: '#fff', paddingHorizontal: 14, paddingVertical: 12, borderTopWidth: 1, borderTopColor: '#DCE8E6', shadowColor: '#12343B', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 4 }, attachBtn: { width: 38, height: 38, backgroundColor: '#EDF5F3', borderRadius: 19, justifyContent: 'center', alignItems: 'center', marginRight: 8, borderWidth: 1, borderColor: '#D0E3DF' }, listeningBtn: { backgroundColor: '#FDE8E8', borderColor: '#E77B7B' }, attachIcon: { fontSize: 16 }, inputWrapper: { flex: 1, backgroundColor: '#F7FBFA', borderRadius: 19, borderWidth: 1, borderColor: '#DCE8E6', paddingHorizontal: 13, paddingVertical: 9, minHeight: 38, maxHeight: 100 }, input: { fontSize: 14, color: '#315156', lineHeight: 19, textAlignVertical: 'top' }, sendBtn: { width: 38, height: 38, backgroundColor: '#A5B9B8', borderRadius: 19, justifyContent: 'center', alignItems: 'center', marginLeft: 8 }, sendBtnActive: { backgroundColor: '#0F766E', shadowColor: '#0F766E', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.22, shadowRadius: 6, elevation: 3 }, sendIcon: { fontSize: 16, color: '#fff', fontWeight: 'bold' },
});
