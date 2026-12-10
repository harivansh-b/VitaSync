import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useFeedback } from '@/components/Feedback';
import { Button, Card, Chips, Divider, Field, Icon, IconButton, Loaded, Notice, Screen, Sheet, Tap, T, styles as kit } from '@/components/kit';
import { useTheme } from '@/components/ThemeContext';
import { api, messageOf, type FamilyMember } from '@/lib/api';
import { choosePerson, usePerson, type Person } from '@/lib/person';
import { useLoad } from '@/lib/useLoad';

const relations = ['Parent', 'Child', 'Partner', 'Sibling', 'Other'].map((value) => ({ value, label: value }));

export default function FamilyScreen() {
  const state = useLoad(api.listFamily);
  const router = useRouter();
  const { person } = usePerson();
  const { toast, confirm } = useFeedback();
  const [editing, setEditing] = useState<FamilyMember | 'new' | null>(null);

  // Someone removed on another device can no longer be viewed here.
  const missing = person && state.data && !state.data.some((member) => member.id === person.id);
  useEffect(() => { if (missing) choosePerson(null); }, [missing]);

  const view = (next: Person | null) => { choosePerson(next); router.navigate('/'); };
  const remove = async (member: FamilyMember) => {
    if (!(await confirm({ title: `Remove ${member.name}?`, text: 'This permanently deletes their medicines, records, attached files, journal and health details.', action: 'Remove', danger: true }))) return;
    try {
      await api.removeFamilyMember(member.id);
      setEditing(null);
      state.change((list) => list.filter((entry) => entry.id !== member.id));
      if (person?.id === member.id) choosePerson(null);
      toast(`${member.name} removed`);
    } catch (error) { toast(messageOf(error)); }
  };
  const saved = (member: FamilyMember) => {
    state.change((list) => (list.some((entry) => entry.id === member.id) ? list.map((entry) => (entry.id === member.id ? member : entry)) : [...list, member]));
    if (person?.id === member.id) choosePerson({ id: member.id, name: member.name });
    setEditing(null);
    toast(editing === 'new' ? `${member.name} added` : 'Changes saved');
  };

  return (
    <>
      <Screen back title="Family" subtitle="Choose whose records to see" refresh={state.refresh} actions={state.data ? <Button title="Add" icon="plus" onPress={() => setEditing('new')} /> : null}>
        <Loaded state={state}>
          {(list) => (
            <Card>
              <PersonRow name="You" detail="Your own records" on={!person} onPress={() => view(null)} />
              {list.map((member) => (
                <React.Fragment key={member.id}>
                  <Divider />
                  <PersonRow name={member.name} detail={member.relation} on={person?.id === member.id} onPress={() => view({ id: member.id, name: member.name })} onEdit={() => setEditing(member)} />
                </React.Fragment>
              ))}
            </Card>
          )}
        </Loaded>
        <T variant="small" color="muted">Everyone has their own medicines, records, journal and Vita Bot conversation. Dose reminders on this phone cover the whole family.</T>
      </Screen>
      <Sheet visible={editing !== null} title={editing === 'new' ? 'Add a person' : 'Edit person'} onClose={() => setEditing(null)}>
        {editing && <PersonForm member={editing === 'new' ? null : editing} onSaved={saved} onRemove={remove} />}
      </Sheet>
    </>
  );
}

function PersonRow({ name, detail, on, onPress, onEdit }: { name: string; detail: string; on: boolean; onPress: () => void; onEdit?: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={kit.line}>
      <Tap onPress={onPress} role="radio" aria-checked={on} accessibilityLabel={`${name}, ${detail}`} depth={0.985} style={[kit.row, kit.fill]}>
        <Icon name={on ? 'check-circle' : 'account-circle-outline'} size={26} color={colors.primary} />
        <View style={kit.fill}><T variant="strong">{name}</T><T variant="small" color="muted">{detail}</T></View>
      </Tap>
      {onEdit && <IconButton icon="pencil-outline" label={`Edit ${name}`} onPress={onEdit} color="muted" />}
    </View>
  );
}

function PersonForm({ member, onSaved, onRemove }: { member: FamilyMember | null; onSaved: (member: FamilyMember) => void; onRemove: (member: FamilyMember) => void }) {
  const [name, setName] = useState(member?.name ?? '');
  const [relation, setRelation] = useState(member?.relation ?? 'Parent');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const save = async () => {
    if (!name.trim()) return setError('Enter their name.');
    setBusy(true); setError(null);
    const input = { name: name.trim(), relation };
    try { onSaved(member ? await api.updateFamilyMember(member.id, input) : await api.addFamilyMember(input)); } catch (problem) { setError(messageOf(problem)); setBusy(false); }
  };
  return (
    <>
      <Field label="Name" value={name} onChangeText={setName} maxLength={80} autoFocus={!member} />
      <View style={{ gap: 8 }}><T variant="label">They are your</T><Chips label="Relation" options={relations} value={relation} onChange={setRelation} /></View>
      {error && <Notice tone="danger">{error}</Notice>}
      <Button title={member ? 'Save changes' : 'Add person'} onPress={save} busy={busy} />
      {member && <Button title="Remove" icon="trash-can-outline" kind="quiet" onPress={() => onRemove(member)} />}
    </>
  );
}
