import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useFeedback } from '@/components/Feedback';
import { Button, Card, Chips, Divider, Empty, Field, Icon, IconButton, Loaded, Notice, Screen, Sheet, T, styles as kit } from '@/components/kit';
import { useTheme } from '@/components/ThemeContext';
import { api, messageOf, type DocumentType, type HealthDocument, type PickedFile } from '@/lib/api';
import { openLink } from '@/lib/files';
import { formatDay, localDay, parseDay } from '@/lib/dates';
import { useLoad } from '@/lib/useLoad';

const tabs = [{ value: 'consultation', label: 'Visits', icon: 'stethoscope' }, { value: 'bill', label: 'Bills', icon: 'receipt-text-outline' }] as const;
const rupees = (amount: number) => `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 })}`;
const newestFirst = (list: HealthDocument[]) => [...list].sort((a, b) => b.date.localeCompare(a.date) || b.created_at.localeCompare(a.created_at));

export default function RecordsScreen() {
  const state = useLoad(api.listDocuments);
  const { toast, confirm } = useFeedback();
  const [kind, setKind] = useState<DocumentType>('consultation');
  const [adding, setAdding] = useState(false);
  const visits = kind === 'consultation';

  const remove = async (item: HealthDocument) => {
    if (!(await confirm({ title: `Delete “${item.name}”?`, text: item.has_file ? 'This also deletes the attached file. You can’t undo it.' : 'You can’t undo this.', action: 'Delete', danger: true }))) return;
    try { await api.deleteDocument(item.id); state.change((list) => list.filter((entry) => entry.id !== item.id)); toast('Record deleted'); } catch (error) { toast(messageOf(error)); }
  };

  return (
    <>
      <Screen title="Records" refresh={state.refresh} actions={state.data?.some((item) => item.document_type === kind) ? <Button title="Add" icon="plus" onPress={() => setAdding(true)} /> : null}>
        <Chips label="Record type" options={tabs} value={kind} onChange={setKind} />
        <Loaded state={state}>
          {(all) => {
            const items = all.filter((item) => item.document_type === kind);
            if (!items.length) return <Empty icon={visits ? 'stethoscope' : 'receipt-text-outline'} title={visits ? 'No visits yet' : 'No bills yet'} text={visits ? 'Keep the date, the doctor and the prescription together.' : 'Add bills to see what you spend on healthcare.'} action={<Button title={visits ? 'Add a visit' : 'Add a bill'} icon="plus" onPress={() => setAdding(true)} />} />;
            const year = localDay().slice(0, 4);
            const spent = items.filter((item) => item.date.startsWith(year)).reduce((sum, item) => sum + (item.amount ?? 0), 0);
            return (
              <>
                {!visits && <View><T variant="title">{rupees(spent)}</T><T variant="small" color="muted">spent in {year}</T></View>}
                <Card>{items.map((item, index) => <React.Fragment key={item.id}>{index > 0 && <Divider />}<Item item={item} onDelete={() => remove(item)} /></React.Fragment>)}</Card>
              </>
            );
          }}
        </Loaded>
      </Screen>
      <Sheet visible={adding} title={visits ? 'Add a visit' : 'Add a bill'} onClose={() => setAdding(false)}>
        {adding && <RecordForm kind={kind} onSaved={(saved) => { state.change((list) => newestFirst([saved, ...list])); setAdding(false); toast(visits ? 'Visit added' : 'Bill added'); }} />}
      </Sheet>
    </>
  );
}

function Item({ item, onDelete }: { item: HealthDocument; onDelete: () => void }) {
  const { toast } = useFeedback();
  const open = () => openLink(() => api.documentFile(item.id)).catch((error) => toast(messageOf(error)));
  return (
    <View style={kit.row}>
      <View style={kit.fill}>
        <T variant="strong">{item.name}</T>
        <T variant="small" color="muted">{[formatDay(parseDay(item.date)), item.doctor].filter(Boolean).join(' · ')}</T>
        {!!item.notes && <T variant="small" style={{ marginTop: 4 }}>{item.notes}</T>}
      </View>
      {item.amount !== null && <T variant="strong">{rupees(item.amount)}</T>}
      <View style={styles.actions}>
        {item.has_file && <IconButton icon="paperclip" label={`Open the file for ${item.name}`} onPress={open} color="primary" />}
        <IconButton icon="trash-can-outline" label={`Delete ${item.name}`} onPress={onDelete} color="muted" />
      </View>
    </View>
  );
}

function RecordForm({ kind, onSaved }: { kind: DocumentType; onSaved: (item: HealthDocument) => void }) {
  const { colors } = useTheme();
  const visits = kind === 'consultation';
  const [name, setName] = useState('');
  const [doctor, setDoctor] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(localDay());
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<PickedFile | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pick = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/*'], copyToCacheDirectory: true });
      if (result.canceled) return;
      const asset = result.assets[0];
      if ((asset.size ?? 0) > 10 * 1024 * 1024) return setError('Choose a file smaller than 10 MB.');
      setError(null); setFile({ uri: asset.uri, name: asset.name });
      if (!name.trim()) setName(asset.name.replace(/\.[^.]+$/, ''));
    } catch { setError('Could not open that file. Try another one.'); }
  };
  const save = async () => {
    const cost = Number(amount.replace(/[₹,\s]/g, ''));
    if (!name.trim()) return setError(visits ? 'Say what the visit was for.' : 'Give the bill a name.');
    if (!parseDay(date)) return setError('Enter the date as year-month-day, like 2026-12-26.');
    if (!visits && (!amount.trim() || !Number.isFinite(cost) || cost < 0)) return setError('Enter the bill amount as a number.');
    setBusy(true); setError(null);
    try { onSaved(await api.createDocument({ name: name.trim(), document_type: kind, date: date.trim(), amount: visits ? undefined : cost, doctor: doctor.trim() || undefined, notes: notes.trim() || undefined }, file)); }
    catch (problem) { setError(messageOf(problem)); setBusy(false); }
  };

  return (
    <>
      <Field label="What was it for?" value={name} onChangeText={setName} placeholder={visits ? 'Skin allergy follow-up' : 'Blood test'} maxLength={160} />
      {visits ? <Field label="Doctor or clinic (optional)" value={doctor} onChangeText={setDoctor} maxLength={120} /> : <Field label="Amount in ₹" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />}
      <Field label="Date" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" maxLength={10} />
      <Field label="Notes (optional)" value={notes} onChangeText={setNotes} multiline maxLength={1000} />
      {file
        ? <View style={[styles.file, { borderColor: colors.border }]}><Icon name="paperclip" size={20} color={colors.primary} /><T variant="label" style={kit.fill} numberOfLines={1}>{file.name}</T><IconButton icon="close" label="Remove file" onPress={() => setFile(null)} /></View>
        : <Button title="Attach a PDF or photo" icon="paperclip" kind="quiet" onPress={pick} />}
      {error && <Notice tone="danger">{error}</Notice>}
      <Button title={visits ? 'Save visit' : 'Save bill'} onPress={save} busy={busy} />
    </>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', marginRight: -10 },
  file: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 14, paddingLeft: 14, minHeight: 50 },
});
