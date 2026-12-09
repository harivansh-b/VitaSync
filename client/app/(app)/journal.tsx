import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFeedback } from '@/components/Feedback';
import { Button, Card, Chips, Empty, Field, Icon, Loaded, Notice, Screen, Sheet, T, Tap, styles as kit } from '@/components/kit';
import { useTheme } from '@/components/ThemeContext';
import { api, messageOf, type JournalEntry, type Mood } from '@/lib/api';
import { daysAgo, formatDay, localDay } from '@/lib/dates';
import { MOODS, moodIcon } from '@/lib/moods';
import { useLoad } from '@/lib/useLoad';

export default function JournalScreen() {
  const { colors } = useTheme();
  const state = useLoad(api.listJournal);
  const [editing, setEditing] = useState<JournalEntry | 'new' | null>(null);

  return (
    <>
      <Screen title="Journal" refresh={state.refresh} actions={state.data?.length ? <Button title="Write" icon="pencil-outline" onPress={() => setEditing('new')} /> : null}>
        <Loaded state={state}>
          {(entries) => entries.length === 0
            ? <Empty icon="notebook-outline" title="Nothing written yet" text="A sentence or two a day is enough to spot patterns later." action={<Button title="Write an entry" icon="pencil-outline" onPress={() => setEditing('new')} />} />
            : (
              <>
                <Week entries={entries} />
                {entries.map((entry) => (
                  <Tap key={entry.id} onPress={() => setEditing(entry)} accessibilityLabel={`Edit the ${entry.mood.toLowerCase()} entry from ${formatDay(new Date(entry.created_at))}`} depth={0.985}>
                    <Card style={styles.entry}>
                      <View style={kit.line}>
                        <Icon name={moodIcon(entry.mood)} size={24} color={colors.primary} />
                        <T variant="strong" style={kit.fill}>{entry.mood}</T>
                        <T variant="small" color="muted">{formatDay(new Date(entry.created_at))}</T>
                      </View>
                      <T numberOfLines={4}>{entry.content}</T>
                    </Card>
                  </Tap>
                ))}
              </>
            )}
        </Loaded>
      </Screen>
      <Sheet visible={editing !== null} title={editing === 'new' ? 'New entry' : 'Edit entry'} onClose={() => setEditing(null)}>
        {editing && (
          <EntryForm
            entry={editing === 'new' ? null : editing}
            onSaved={(saved) => { state.change((list) => list.some((entry) => entry.id === saved.id) ? list.map((entry) => (entry.id === saved.id ? saved : entry)) : [saved, ...list]); setEditing(null); }}
            onDeleted={(id) => { state.change((list) => list.filter((entry) => entry.id !== id)); setEditing(null); }}
          />
        )}
      </Sheet>
    </>
  );
}

/** The last mood recorded on each of the past seven days. */
function Week({ entries }: { entries: JournalEntry[] }) {
  const { colors } = useTheme();
  return (
    <View style={styles.week}>
      {[6, 5, 4, 3, 2, 1, 0].map((count) => {
        const date = daysAgo(count);
        const entry = entries.find((item) => localDay(new Date(item.created_at)) === localDay(date));
        const weekday = date.toLocaleDateString('en-IN', { weekday: 'short' });
        return (
          <View key={count} style={styles.day} role="img" aria-label={`${weekday}: ${entry ? entry.mood : 'no entry'}`}>
            <View style={[styles.face, { backgroundColor: entry ? colors.soft : 'transparent', borderColor: entry ? colors.soft : colors.border }]}>{entry && <Icon name={moodIcon(entry.mood)} size={22} color={colors.primary} />}</View>
            <T variant="small" color="muted" style={{ fontSize: 12 }}>{weekday}</T>
          </View>
        );
      })}
    </View>
  );
}

function EntryForm({ entry, onSaved, onDeleted }: { entry: JournalEntry | null; onSaved: (entry: JournalEntry) => void; onDeleted: (id: string) => void }) {
  const { toast } = useFeedback();
  const [mood, setMood] = useState<Mood | null>(entry?.mood ?? null);
  const [content, setContent] = useState(entry?.content ?? '');
  const [busy, setBusy] = useState<'save' | 'delete' | null>(null);
  const [sure, setSure] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    if (!mood) return setError('Pick the mood that fits best.');
    if (content.trim().length < 10) return setError('Write at least 10 characters.');
    setBusy('save'); setError(null);
    try { onSaved(await (entry ? api.updateJournal(entry.id, { content: content.trim(), mood }) : api.createJournal({ content: content.trim(), mood }))); toast(entry ? 'Entry updated' : 'Entry saved'); }
    catch (problem) { setError(messageOf(problem)); setBusy(null); }
  };
  const remove = async () => {
    if (!sure) return setSure(true);
    setBusy('delete'); setError(null);
    try { await api.deleteJournal(entry!.id); onDeleted(entry!.id); toast('Entry deleted'); } catch (problem) { setError(messageOf(problem)); setBusy(null); }
  };

  return (
    <>
      <View style={{ gap: 8 }}><T variant="label">How do you feel?</T><Chips label="Mood" options={MOODS} value={mood} onChange={setMood} /></View>
      <Field label="What happened today?" value={content} onChangeText={setContent} multiline maxLength={5000} />
      {error && <Notice tone="danger">{error}</Notice>}
      <Button title={entry ? 'Save changes' : 'Save entry'} onPress={save} busy={busy === 'save'} disabled={!!busy} />
      {entry && <Button title={sure ? 'Delete for good' : 'Delete'} kind={sure ? 'danger' : 'quiet'} icon="trash-can-outline" onPress={remove} busy={busy === 'delete'} disabled={!!busy} />}
    </>
  );
}

const styles = StyleSheet.create({
  entry: { gap: 10, paddingVertical: 16 },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { alignItems: 'center', gap: 4 },
  face: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
