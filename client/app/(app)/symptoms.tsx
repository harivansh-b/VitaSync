import React, { useState } from 'react';
import { Linking, View } from 'react-native';
import { useFeedback } from '@/components/Feedback';
import { Button, Chips, Field, Icon, Notice, Screen, T, type IconName } from '@/components/kit';
import { useTheme } from '@/components/ThemeContext';
import { api, messageOf, type SymptomInput, type SymptomResult } from '@/lib/api';
import { usePrefs } from '@/lib/prefs';

const durations = [{ value: 'today', label: 'Since today' }, { value: 'days', label: 'A few days' }, { value: 'week', label: 'About a week' }, { value: 'longer', label: 'Longer' }] as const;
const severities = [{ value: '2', label: 'Mild' }, { value: '5', label: 'Moderate' }, { value: '8', label: 'Severe' }, { value: '10', label: 'Worst ever' }] as const;
const signs = [
  { value: 'chest_pain', label: 'Chest pain or pressure' }, { value: 'breathing', label: 'Trouble breathing' }, { value: 'fainting', label: 'Fainting' }, { value: 'bleeding', label: 'Heavy bleeding' },
  { value: 'stroke', label: 'Face droop, weak arm or slurred speech' }, { value: 'confusion', label: 'Confusion' }, { value: 'high_fever', label: 'Fever above 103 °F' }, { value: 'stiff_neck', label: 'Stiff neck with fever' }, { value: 'dehydration', label: 'Can’t keep fluids down' },
];
const looks: Record<SymptomResult['level'], { icon: IconName; tone: 'danger' | 'warn' | 'primary'; soft: 'dangerSoft' | 'warnSoft' | 'soft' }> = {
  emergency: { icon: 'ambulance', tone: 'danger', soft: 'dangerSoft' }, today: { icon: 'clock-alert-outline', tone: 'danger', soft: 'dangerSoft' },
  soon: { icon: 'calendar-clock', tone: 'warn', soft: 'warnSoft' }, self_care: { icon: 'home-heart', tone: 'primary', soft: 'soft' },
};

export default function SymptomsScreen() {
  const { colors } = useTheme();
  const { toast } = useFeedback();
  const { prefs } = usePrefs();
  const [symptom, setSymptom] = useState('');
  const [duration, setDuration] = useState<SymptomInput['duration'] | null>(null);
  const [severity, setSeverity] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SymptomResult | null>(null);

  const check = async () => {
    if (symptom.trim().length < 2 || !duration || !severity) return setError('Describe the symptom, then choose how long and how bad.');
    setBusy(true); setError(null);
    try { setResult(await api.checkSymptom({ symptom: symptom.trim(), duration, severity: Number(severity), warning_signs: warnings, language: prefs.language })); }
    catch (problem) { setError(messageOf(problem)); }
    setBusy(false);
  };
  const again = () => { setResult(null); setSymptom(''); setDuration(null); setSeverity(null); setWarnings([]); };

  if (result) {
    const look = looks[result.level];
    return (
      <Screen back title="What to do" subtitle={symptom.trim()}>
        <View role="alert" style={{ borderRadius: 24, padding: 22, gap: 10, backgroundColor: colors[look.soft] }}>
          <Icon name={look.icon} size={36} color={colors[look.tone]} />
          <T variant="title">{result.title}</T>
          <T>{result.advice}</T>
          {result.level === 'emergency' && <Button title="Call 112" icon="phone" kind="danger" onPress={() => Linking.openURL('tel:112').catch(() => toast('Dial 112 from your phone'))} />}
        </View>
        {!!result.summary && <View style={{ gap: 8 }}><T variant="heading">About this symptom</T><T>{result.summary}</T><T variant="small" color="muted">Written by Vita Bot. The advice above comes from fixed rules.</T></View>}
        <T variant="small" color="muted">{result.disclaimer}</T>
        <Button title="Check another symptom" kind="quiet" onPress={again} />
      </Screen>
    );
  }
  return (
    <Screen back title="Check a symptom" subtitle="See how soon to get help">
      <Notice icon="phone-alert-outline">If this feels like an emergency, don’t fill this in. Call 112 or your local emergency number.</Notice>
      <Field label="What’s bothering you?" value={symptom} onChangeText={setSymptom} placeholder="Headache behind my eyes" maxLength={300} />
      <Question text="Do you have any of these?"><Chips label="Warning signs" options={signs} value={warnings} onChange={(sign) => setWarnings((current) => (current.includes(sign) ? current.filter((item) => item !== sign) : [...current, sign]))} /></Question>
      <Question text="How long has it been going on?"><Chips label="Duration" options={durations} value={duration} onChange={setDuration} /></Question>
      <Question text="How bad is it?"><Chips label="Severity" options={severities} value={severity} onChange={setSeverity} /></Question>
      {error && <Notice tone="danger">{error}</Notice>}
      <Button title="See what to do" onPress={check} busy={busy} />
    </Screen>
  );
}

function Question({ text, children }: { text: string; children: React.ReactNode }) {
  return <View style={{ gap: 10 }}><T variant="label">{text}</T>{children}</View>;
}
