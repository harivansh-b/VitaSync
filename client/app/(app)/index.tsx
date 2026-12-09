import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import DoseCheck from '@/components/DoseCheck';
import { Button, Card, Divider, IconButton, Loaded, Row, Screen, T, styles as kit } from '@/components/kit';
import { useTheme } from '@/components/ThemeContext';
import { api, type HealthScore, type Medication } from '@/lib/api';
import { formatTime, localDay } from '@/lib/dates';
import { usePerson } from '@/lib/person';
import { useSession } from '@/lib/session';
import { takenOn, useDoses } from '@/lib/useDoses';
import { useLoad } from '@/lib/useLoad';

type Today = { name: string; score: HealthScore; medications: Medication[] };
const load = async (): Promise<Today> => {
  const [profile, score, medications] = await Promise.all([api.getProfile(), api.getHealthScore(), api.listMedications()]);
  return { name: profile.name.trim().split(' ')[0], score, medications };
};

const greeting = () => { const hour = new Date().getHours(); return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'; };

export default function TodayScreen() {
  const router = useRouter();
  const state = useLoad(load);
  const { change } = state;
  const changeDoses = React.useCallback((update: (list: Medication[]) => Medication[]) => change((current) => ({ ...current, medications: update(current.medications) })), [change]);
  const mark = useDoses(state.data?.medications ?? null, changeDoses);
  const { person } = usePerson();
  const { firstName } = useSession();
  const { reload } = state;
  const name = state.data?.name;
  // Clerk knows the first name but doesn't send it to the server.
  const nameless = name !== undefined && (!name || name.startsWith('user_')) && !person;
  React.useEffect(() => {
    if (nameless && firstName) api.getProfile().then((profile) => api.updateProfile({ ...profile, name: firstName })).then(reload).catch(() => undefined);
  }, [nameless, firstName, reload]);

  return (
    <Screen
      title={person ? `${person.name}’s day` : `${greeting()}${name && !nameless ? `, ${name}` : ''}`}
      subtitle={new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
      actions={<><IconButton icon="heart-pulse" label="Health details" onPress={() => router.navigate('/healthDetails')} /><IconButton icon="cog-outline" label="Settings" onPress={() => router.navigate('/settings')} /></>}
      refresh={state.refresh}
    >
      <Loaded state={state}>
        {({ medications, score }) => (
          <>
            <NextDose medications={medications} onTake={(item) => mark(item, true)} onAdd={() => router.navigate('/medication')} />
            {medications.length > 0 && (
              <Card>
                {medications.map((item, index) => {
                  const taken = takenOn(item, localDay());
                  return (
                    <React.Fragment key={item.id}>
                      {index > 0 && <Divider />}
                      <View style={kit.row}>
                        <T variant="label" color="muted" style={styles.time}>{formatTime(item.time)}</T>
                        <View style={kit.fill}><T variant="strong" color={taken ? 'muted' : 'text'}>{item.name}</T>{!!item.dosage && <T variant="small" color="muted">{item.dosage}</T>}</View>
                        <DoseCheck taken={taken} name={item.name} onChange={(next) => mark(item, next)} />
                      </View>
                    </React.Fragment>
                  );
                })}
              </Card>
            )}
            <Card>
              <Row icon="heart-pulse" title={score.score === null ? 'Add your vitals' : `Vitals: ${score.status.toLowerCase()}`}
                detail={score.score === null ? 'Heart rate, blood pressure, oxygen and temperature' : score.notes[0] ?? 'Everything you recorded is in the usual adult range'} onPress={() => router.navigate('/healthDetails')} />
              <Divider />
              <Row icon="stethoscope" title="Check a symptom" detail="Find out how soon to get help" onPress={() => router.navigate('/symptoms')} />
              <Divider />
              <Row icon="message-text-outline" title="Ask Vita Bot" detail="General health questions, typed or spoken" onPress={() => router.navigate('/chat')} />
            </Card>
          </>
        )}
      </Loaded>
    </Screen>
  );
}

function NextDose({ medications, onTake, onAdd }: { medications: Medication[]; onTake: (item: Medication) => void; onAdd: () => void }) {
  const { colors } = useTheme();
  const today = localDay();
  const next = medications.find((item) => !takenOn(item, today));
  const taken = medications.filter((item) => takenOn(item, today)).length;
  const now = new Date();
  const late = next && next.time < `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  return (
    <View style={[styles.panel, { backgroundColor: colors.panel }]}>
      {medications.length > 0 && (
        <View style={styles.doses} role="img" aria-label={`${taken} of ${medications.length} doses taken today`}>
          {medications.map((item) => <View key={item.id} style={[styles.dose, { backgroundColor: takenOn(item, today) ? colors.panelAccent : colors.panelLine }]} />)}
        </View>
      )}
      <View style={{ gap: 4 }}>
        <T variant="label" color="onPanelMuted">{next ? `${late ? 'Due since' : 'Next at'} ${formatTime(next.time)}` : medications.length ? 'Today' : 'Medicines'}</T>
        <T variant="title" color="onPanel">{next ? next.name : medications.length ? 'All doses taken' : 'Plan your doses'}</T>
        <T color="onPanelMuted">{next ? [next.dosage, `${taken} of ${medications.length} taken today`].filter(Boolean).join(' · ') : medications.length ? 'Nothing else is due until tomorrow.' : 'Add a medicine and it will show up here at the right time.'}</T>
      </View>
      {next ? <Button kind="panel" title="Mark as taken" icon="check" onPress={() => onTake(next)} /> : medications.length === 0 && <Button kind="panel" title="Add a medicine" icon="plus" onPress={onAdd} />}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderRadius: 24, padding: 22, gap: 18 },
  doses: { flexDirection: 'row', gap: 5 },
  dose: { flex: 1, height: 10, borderRadius: 5 },
  time: { width: 76 },
});
