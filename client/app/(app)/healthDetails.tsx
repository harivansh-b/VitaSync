import React, { useState } from 'react';
import { View } from 'react-native';
import { useFeedback } from '@/components/Feedback';
import { Button, Card, Divider, Field, Icon, Loaded, Notice, Screen, Sheet, T, styles as kit } from '@/components/kit';
import { useTheme } from '@/components/ThemeContext';
import { api, messageOf, type HealthProfile, type HealthScore } from '@/lib/api';
import { useLoad } from '@/lib/useLoad';

type Key = keyof HealthProfile;
type Item = { key: Key; label: string; unit?: string; range?: [number, number]; whole?: boolean; hint?: string; list?: boolean; max?: number };
type Group = { title: string; items: Item[] };

const groups: Group[] = [
  { title: 'Vitals', items: [
    { key: 'heart_rate', label: 'Heart rate', unit: 'bpm', range: [20, 250], whole: true },
    { key: 'blood_pressure', label: 'Blood pressure', unit: 'mmHg', hint: 'Like 118/76' },
    { key: 'blood_oxygen', label: 'Blood oxygen', unit: '%', range: [50, 100] },
    { key: 'temperature_f', label: 'Temperature', unit: '°F', range: [80, 120] },
  ] },
  { title: 'About you', items: [
    { key: 'name', label: 'Name', max: 80 },
    { key: 'age', label: 'Age', unit: 'years', range: [0, 150], whole: true },
    { key: 'gender', label: 'Gender', max: 40 },
    { key: 'height_cm', label: 'Height', unit: 'cm', range: [30, 300] },
    { key: 'weight_kg', label: 'Weight', unit: 'kg', range: [1, 500] },
    { key: 'blood_group', label: 'Blood group', hint: 'Like O+ or AB-', max: 10 },
  ] },
  { title: 'Conditions and allergies', items: [
    { key: 'conditions', label: 'Conditions', hint: 'Separate with commas, like asthma, diabetes', list: true },
    { key: 'allergies', label: 'Allergies', hint: 'Separate with commas, like penicillin, peanuts', list: true },
  ] },
];

const load = async () => { const [profile, score] = await Promise.all([api.getProfile(), api.getHealthScore()]); return { profile, score }; };
const asText = (value: HealthProfile[Key]) => (Array.isArray(value) ? value.join(', ') : value === null ? '' : String(value));

export default function HealthDetailsScreen() {
  const state = useLoad(load);
  const { toast } = useFeedback();
  const [editing, setEditing] = useState<Group | null>(null);
  return (
    <>
      <Screen back title="Health details" subtitle="Vita Bot uses these to tailor its answers" refresh={state.refresh}>
        <Loaded state={state}>
          {({ profile, score }) => (
            <>
              <Summary score={score} />
              {groups.map((group) => (
                <View key={group.title} style={{ gap: 10 }}>
                  <View style={kit.line}><T variant="heading" style={kit.fill}>{group.title}</T><Button title="Edit" kind="quiet" onPress={() => setEditing(group)} style={{ minHeight: 44, paddingVertical: 8 }} /></View>
                  <Card>
                    {group.items.map((item, index) => {
                      const text = asText(profile[item.key]);
                      return (
                        <React.Fragment key={item.key}>
                          {index > 0 && <Divider />}
                          <View style={[kit.row, { minHeight: 48 }]}>
                            <T color="muted">{item.label}</T>
                            <T variant={text ? 'strong' : 'body'} color={text ? 'text' : 'muted'} style={[kit.fill, { textAlign: 'right' }]}>{text ? `${text}${item.unit ? ` ${item.unit}` : ''}` : 'Not added'}</T>
                          </View>
                        </React.Fragment>
                      );
                    })}
                  </Card>
                </View>
              ))}
            </>
          )}
        </Loaded>
      </Screen>
      <Sheet visible={!!editing} title={`Edit ${editing?.title.toLowerCase() ?? ''}`} onClose={() => setEditing(null)}>
        {editing && state.data && <GroupForm group={editing} profile={state.data.profile} onSaved={() => { setEditing(null); toast('Health details saved'); void state.reload(); }} />}
      </Sheet>
    </>
  );
}

function Summary({ score }: { score: HealthScore }) {
  const { colors } = useTheme();
  if (score.score === null) return null;
  const good = score.notes.length === 0;
  return (
    <View style={{ borderRadius: 20, padding: 18, gap: 6, backgroundColor: good ? colors.soft : colors.warnSoft }}>
      <View style={kit.line}><Icon name={good ? 'check-circle-outline' : 'alert-circle-outline'} size={24} color={good ? colors.primary : colors.warn} /><T variant="heading" color={good ? 'text' : 'warn'} style={kit.fill}>{score.status}</T></View>
      {good ? <T variant="small">The vitals you recorded are within usual adult resting ranges.</T> : score.notes.map((note) => <T key={note} variant="small" color="warn">{note}.</T>)}
      <T variant="small" color={good ? 'muted' : 'warn'}>This compares your numbers with general ranges. It isn’t a diagnosis.</T>
    </View>
  );
}

function GroupForm({ group, profile, onSaved }: { group: Group; profile: HealthProfile; onSaved: () => void }) {
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(group.items.map((item) => [item.key, asText(profile[item.key])])));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    const changes: Record<string, unknown> = {};
    for (const item of group.items) {
      const text = values[item.key].trim();
      if (item.list) changes[item.key] = [...new Set(text.split(',').map((part) => part.trim().slice(0, 80)).filter(Boolean))].slice(0, 30);
      else if (item.key === 'name') changes.name = text;
      else if (!text) changes[item.key] = null;
      else if (item.range) {
        const number = Number(text);
        const [low, high] = item.range;
        if (!Number.isFinite(number) || number < low || number > high || (item.whole && !Number.isInteger(number))) return setError(`${item.label} should be a ${item.whole ? 'whole ' : ''}number from ${low} to ${high}.`);
        changes[item.key] = number;
      } else if (item.key === 'blood_pressure') {
        const reading = text.replace(/\s/g, '');
        if (!/^\d{2,3}\/\d{2,3}$/.test(reading)) return setError('Enter blood pressure as two numbers, like 118/76.');
        changes.blood_pressure = reading;
      } else changes[item.key] = text;
    }
    setBusy(true); setError(null);
    try { await api.updateProfile({ ...profile, ...changes }); onSaved(); } catch (problem) { setError(messageOf(problem)); setBusy(false); }
  };

  return (
    <>
      {group.items.map((item) => (
        <Field key={item.key} label={item.unit ? `${item.label} (${item.unit})` : item.label} hint={item.hint} value={values[item.key]} maxLength={item.max ?? (item.list ? 600 : 10)}
          keyboardType={item.range ? 'decimal-pad' : 'default'} onChangeText={(text) => setValues((current) => ({ ...current, [item.key]: text }))} />
      ))}
      {error && <Notice tone="danger">{error}</Notice>}
      <Button title="Save" onPress={save} busy={busy} />
    </>
  );
}
