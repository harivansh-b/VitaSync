import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useFeedback } from '@/components/Feedback';
import FeedbackItem from '@/components/FeedbackItem';
import { Button, Card, Chips, Divider, Empty, Field, Loaded, Notice, Row, Screen, Sheet, T, styles as kit } from '@/components/kit';
import { api, messageOf, type PatientDetail, type PatientSummary, type ProviderFeedback } from '@/lib/api';
import { formatDay, formatTime, parseDay } from '@/lib/dates';
import { useLoad } from '@/lib/useLoad';

const tabs = [{ value: 'patients', label: 'Patients', icon: 'account-group-outline' }, { value: 'feedback', label: 'Feedback', icon: 'comment-quote-outline' }] as const;
const load = async () => { const [patients, feedback] = await Promise.all([api.listPatients(), api.listAllFeedback()]); return { patients, feedback }; };
const doses = (patient: PatientSummary) => (patient.adherence === null ? null : `${patient.adherence}% of doses taken this week`);

export default function ProviderScreen() {
  const state = useLoad(load);
  const { toast } = useFeedback();
  const [tab, setTab] = useState<'patients' | 'feedback'>('patients');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState<PatientSummary | null>(null);
  const [replying, setReplying] = useState<ProviderFeedback | null>(null);

  return (
    <>
      <Screen back title="Provider area" refresh={state.refresh}>
        <Chips label="Section" options={tabs} value={tab} onChange={setTab} />
        <Loaded state={state}>
          {({ patients, feedback }) => {
            if (tab === 'feedback') {
              if (!feedback.length) return <Empty icon="comment-quote-outline" title="No feedback yet" text="What patients send from Settings appears here." />;
              return <Card>{feedback.map((item, index) => <React.Fragment key={item.id}>{index > 0 && <Divider />}<FeedbackItem item={item} sender={item.sender} action={item.reply ? null : <Button title="Reply" kind="quiet" onPress={() => setReplying(item)} style={{ alignSelf: 'flex-start', minHeight: 44, paddingVertical: 8 }} />} /></React.Fragment>)}</Card>;
            }
            if (!patients.length) return <Empty icon="account-group-outline" title="No shared records yet" text="Patients appear here once they turn on sharing in Settings." />;
            const found = patients.filter((patient) => patient.name.toLowerCase().includes(search.trim().toLowerCase()));
            return (
              <>
                {patients.length > 5 && <Field label="Find a patient" value={search} onChangeText={setSearch} />}
                {found.length ? <Card>{found.map((patient, index) => (
                  <React.Fragment key={patient.id}>
                    {index > 0 && <Divider />}
                    <Row icon={patient.status === 'Needs attention' ? 'alert-circle-outline' : 'account-circle-outline'} title={patient.age === null ? patient.name : `${patient.name}, ${patient.age}`} detail={[patient.status, doses(patient)].filter(Boolean).join(' · ')} onPress={() => setOpen(patient)} />
                  </React.Fragment>
                ))}</Card> : <T color="muted">Nobody matches “{search.trim()}”.</T>}
              </>
            );
          }}
        </Loaded>
      </Screen>
      <Sheet visible={open !== null} title={open?.name ?? ''} onClose={() => setOpen(null)}>{open && <Patient id={open.id} />}</Sheet>
      <Sheet visible={replying !== null} title={`Reply to ${replying?.sender ?? ''}`} onClose={() => setReplying(null)}>
        {replying && <ReplyForm item={replying} onSent={(reply) => { state.change((current) => ({ ...current, feedback: current.feedback.map((entry) => (entry.id === replying.id ? { ...entry, reply } : entry)) })); setReplying(null); toast('Reply sent'); }} />}
      </Sheet>
    </>
  );
}

function Patient({ id }: { id: string }) {
  const [data, setData] = useState<PatientDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let current = true;
    api.getPatient(id).then((detail) => { if (current) { setData(detail); setError(null); } }, (problem) => { if (current) setError(messageOf(problem)); });
    return () => { current = false; };
  }, [id, attempt]);
  return (
    <Loaded state={{ data, error, reload: () => setAttempt(attempt + 1) }}>
      {(patient) => {
        const { profile } = patient;
        const facts: [string, string | null][] = [
          ['Doses', doses(patient) ?? 'No full day recorded yet'],
          ['Heart rate', profile.heart_rate && `${profile.heart_rate} bpm`], ['Blood pressure', profile.blood_pressure && `${profile.blood_pressure} mmHg`],
          ['Blood oxygen', profile.blood_oxygen && `${profile.blood_oxygen} %`], ['Temperature', profile.temperature_f && `${profile.temperature_f} °F`],
          ['Blood group', profile.blood_group], ['Conditions', profile.conditions.join(', ')], ['Allergies', profile.allergies.join(', ')],
        ].map(([label, value]) => [label as string, (value as string) || null]);
        return (
          <>
            {patient.notes.length > 0 && <Notice>{patient.notes.join('. ')}.</Notice>}
            <View>{facts.map(([label, value]) => <View key={label} style={[kit.line, { paddingVertical: 7 }]}><T color="muted">{label}</T><T variant={value ? 'strong' : 'body'} color={value ? 'text' : 'muted'} style={[kit.fill, { textAlign: 'right' }]}>{value ?? 'Not added'}</T></View>)}</View>
            <List title="Medicines" empty="No medicines" items={patient.medications.map((item) => ({ id: item.id, title: item.name, detail: [formatTime(item.time), item.dosage].filter(Boolean).join(' · ') }))} />
            <List title="Visits" empty="No visits" items={patient.visits.map((item) => ({ id: item.id, title: item.name, detail: [formatDay(parseDay(item.date)), item.doctor, item.notes].filter(Boolean).join(' · ') }))} />
            <T variant="small" color="muted">Entered by the patient, not verified.</T>
          </>
        );
      }}
    </Loaded>
  );
}

function List({ title, items, empty }: { title: string; items: { id: string; title: string; detail: string }[]; empty: string }) {
  return (
    <View style={{ gap: 8 }}>
      <T variant="heading">{title}</T>
      {items.length ? items.map((item) => <View key={item.id}><T variant="strong">{item.title}</T><T variant="small" color="muted">{item.detail}</T></View>) : <T color="muted">{empty}</T>}
    </View>
  );
}

function ReplyForm({ item, onSent }: { item: ProviderFeedback; onSent: (reply: string) => void }) {
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const send = async () => {
    if (!reply.trim()) return setError('Write a reply first.');
    setBusy(true); setError(null);
    try { await api.replyToFeedback(item.id, reply.trim()); onSent(reply.trim()); } catch (problem) { setError(messageOf(problem)); setBusy(false); }
  };
  return (
    <>
      <T color="muted">{item.message}</T>
      <Field label="Your reply" value={reply} onChangeText={setReply} multiline maxLength={2000} />
      {error && <Notice tone="danger">{error}</Notice>}
      <Button title="Send reply" onPress={send} busy={busy} />
    </>
  );
}
