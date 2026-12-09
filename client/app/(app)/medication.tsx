import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import DoseCheck from '@/components/DoseCheck';
import { useFeedback } from '@/components/Feedback';
import { Button, Card, Chips, Divider, Empty, Field, Icon, Loaded, Notice, Screen, Sheet, T, Tap, styles as kit } from '@/components/kit';
import { useTheme } from '@/components/ThemeContext';
import { api, messageOf, type Medication } from '@/lib/api';
import { daysAgo, formatTime, isClock, localDay, partOfDay } from '@/lib/dates';
import { takenOn, useDoses } from '@/lib/useDoses';
import { useLoad } from '@/lib/useLoad';

const parts = ['Morning', 'Afternoon', 'Evening', 'Other times'] as const;
const presets = [{ value: '08:00', label: '8 am' }, { value: '14:00', label: '2 pm' }, { value: '20:00', label: '8 pm' }, { value: '22:00', label: '10 pm' }] as const;
const byTime = (list: Medication[]) => [...list].sort((a, b) => a.time.localeCompare(b.time));

export default function MedicationScreen() {
  const state = useLoad(api.listMedications);
  const mark = useDoses(state.data, state.change);
  const [editing, setEditing] = useState<Medication | 'new' | null>(null);

  return (
    <>
      <Screen title="Medicines" subtitle={state.data?.length ? 'Tap one to change it' : undefined} refresh={state.refresh} actions={state.data?.length ? <Button title="Add" icon="plus" onPress={() => setEditing('new')} /> : null}>
        <Loaded state={state}>
          {(list) => list.length === 0
            ? <Empty icon="pill" title="No medicines yet" text="Add what you take and when. Each dose appears on Today." action={<Button title="Add a medicine" icon="plus" onPress={() => setEditing('new')} />} />
            : parts.map((part) => {
              const items = list.filter((item) => partOfDay(item.time) === part);
              return items.length > 0 && (
                <View key={part} style={{ gap: 10 }}>
                  <T variant="heading">{part}</T>
                  <Card>{items.map((item, index) => <React.Fragment key={item.id}>{index > 0 && <Divider />}<Medicine item={item} onEdit={() => setEditing(item)} onTake={(taken) => mark(item, taken)} /></React.Fragment>)}</Card>
                </View>
              );
            })}
        </Loaded>
      </Screen>
      <Sheet visible={editing !== null} title={editing === 'new' ? 'Add a medicine' : 'Edit medicine'} onClose={() => setEditing(null)}>
        {editing && (
          <MedicineForm
            item={editing === 'new' ? null : editing}
            onSaved={(saved) => { state.change((list) => byTime([...list.filter((entry) => entry.id !== saved.id), saved])); setEditing(null); }}
            onDeleted={(id) => { state.change((list) => list.filter((entry) => entry.id !== id)); setEditing(null); }}
          />
        )}
      </Sheet>
    </>
  );
}

function Medicine({ item, onEdit, onTake }: { item: Medication; onEdit: () => void; onTake: (taken: boolean) => void }) {
  const { colors } = useTheme();
  const added = localDay(new Date(item.created_at));
  const week = [6, 5, 4, 3, 2, 1, 0].map((count) => { const date = daysAgo(count); return { day: localDay(date), letter: date.toLocaleDateString('en-IN', { weekday: 'narrow' }) }; });
  return (
    <View style={kit.row}>
      <Tap onPress={onEdit} accessibilityLabel={`Edit ${item.name}`} style={[kit.fill, { gap: 10 }]} depth={0.985}>
        <View><T variant="strong">{item.name}</T><T variant="small" color="muted">{[formatTime(item.time), item.dosage].filter(Boolean).join(' · ')}</T></View>
        <View style={styles.week} role="img" aria-label={`Taken on ${week.filter(({ day }) => takenOn(item, day)).length} of the last 7 days`}>
          {week.map(({ day, letter }) => {
            const taken = takenOn(item, day);
            return (
              <View key={day} style={[styles.day, { backgroundColor: taken ? colors.soft : 'transparent', opacity: day < added && !taken ? 0.4 : 1 }]}>
                {taken ? <Icon name="check" size={14} color={colors.primary} /> : <T variant="small" color="muted" style={styles.letter}>{letter}</T>}
              </View>
            );
          })}
        </View>
      </Tap>
      <DoseCheck taken={takenOn(item, localDay())} name={item.name} onChange={onTake} />
    </View>
  );
}

function MedicineForm({ item, onSaved, onDeleted }: { item: Medication | null; onSaved: (item: Medication) => void; onDeleted: (id: string) => void }) {
  const { toast } = useFeedback();
  const [name, setName] = useState(item?.name ?? '');
  const [dosage, setDosage] = useState(item?.dosage ?? '');
  const [time, setTime] = useState(item?.time ?? '08:00');
  const [busy, setBusy] = useState<'save' | 'delete' | null>(null);
  const [sure, setSure] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    const clock = /^\d:\d\d$/.test(time.trim()) ? `0${time.trim()}` : time.trim();
    if (!name.trim()) return setError('Enter the medicine’s name.');
    if (!isClock(clock)) return setError('Enter the time as 24-hour hours and minutes, like 08:00 or 20:30.');
    setBusy('save'); setError(null);
    try {
      const input = { name: name.trim(), dosage: dosage.trim() || null, time: clock };
      onSaved(await (item ? api.updateMedication(item.id, input) : api.createMedication(input)));
      toast(item ? 'Medicine updated' : `${input.name} added`);
    } catch (problem) { setError(messageOf(problem)); setBusy(null); }
  };
  const remove = async () => {
    if (!sure) return setSure(true);
    setBusy('delete'); setError(null);
    try { await api.deleteMedication(item!.id); onDeleted(item!.id); toast('Medicine deleted'); } catch (problem) { setError(messageOf(problem)); setBusy(null); }
  };

  return (
    <>
      <Field label="Name" value={name} onChangeText={setName} maxLength={120} autoFocus={!item} />
      <Field label="Dose (optional)" value={dosage} onChangeText={setDosage} placeholder="650 mg, 1 tablet" maxLength={80} />
      <View style={{ gap: 10 }}>
        <Field label="Time" value={time} onChangeText={setTime} maxLength={40} hint="24-hour time. For several doses a day, add the medicine once for each time." />
        <Chips label="Common times" options={presets} value={presets.find((preset) => preset.value === time)?.value ?? null} onChange={setTime} />
      </View>
      {error && <Notice tone="danger">{error}</Notice>}
      <Button title={item ? 'Save changes' : 'Add medicine'} onPress={save} busy={busy === 'save'} disabled={!!busy} />
      {item && <Button title={sure ? 'Delete it and its history' : 'Delete'} kind={sure ? 'danger' : 'quiet'} icon="trash-can-outline" onPress={remove} busy={busy === 'delete'} disabled={!!busy} />}
    </>
  );
}

const styles = StyleSheet.create({
  week: { flexDirection: 'row', gap: 4 },
  day: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  letter: { fontSize: 12, lineHeight: 16 },
});
