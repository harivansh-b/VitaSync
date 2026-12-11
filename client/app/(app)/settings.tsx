import React, { useCallback, useState } from 'react';
import { View } from 'react-native';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useFeedback } from '@/components/Feedback';
import { Button, Card, Chips, Divider, Field, Notice, Row, Screen, Sheet, T, Toggle } from '@/components/kit';
import { useTheme } from '@/components/ThemeContext';
import { api, ApiError, messageOf } from '@/lib/api';
import { saveText } from '@/lib/files';
import { localDay } from '@/lib/dates';
import { LANGUAGES, usePrefs } from '@/lib/prefs';
import { usePerson } from '@/lib/person';
import { askForReminders, remindersSupported, syncReminders } from '@/lib/reminders';
import { clerkEnabled, useSession } from '@/lib/session';
import { useLoad } from '@/lib/useLoad';

const themes = [{ value: 'light', label: 'Light', icon: 'white-balance-sunny' }, { value: 'dark', label: 'Dark', icon: 'weather-night' }, { value: 'system', label: 'Auto', icon: 'theme-light-dark' }] as const;

const load = async () => { const [me, shared] = await Promise.all([api.me(), api.getSharing()]); return { me, shared }; };

export default function SettingsScreen() {
  const { themeMode, setThemeMode } = useTheme();
  const { toast, confirm } = useFeedback();
  const { prefs, setPref } = usePrefs();
  const session = useSession();
  const router = useRouter();
  const { person } = usePerson();
  const { data, error, change } = useLoad(load);
  const whose = person ? `${person.name}’s` : 'your';
  const setSharing = useCallback(async (shared: boolean) => {
    const mark = (value: boolean) => change((current) => ({ ...current, shared: value }));
    mark(shared);
    try { await api.setSharing(shared); } catch (problem) { mark(!shared); toast(messageOf(problem)); }
  }, [change, toast]);
  const [changing, setChanging] = useState(false);
  const [busy, setBusy] = useState(false);

  const setReminders = async (on: boolean) => {
    try {
      if (on && !(await askForReminders())) return toast('Allow notifications for VitaSync in your phone’s settings');
      setPref('reminders', on);
      await syncReminders(on);
    } catch (error) { toast(messageOf(error)); }
  };
  const exportData = async () => {
    setBusy(true);
    try { await saveText(`vitasync-${localDay()}.json`, JSON.stringify(await api.exportAccount(), null, 2)); } catch (error) { toast(messageOf(error)); }
    setBusy(false);
  };
  const leave = async (end: () => Promise<void>) => { await syncReminders(false); await end(); };
  const signOut = async () => {
    if (await confirm({ title: 'Sign out?', text: 'Medicine reminders on this device will stop until you sign in again.', action: 'Sign out' })) await leave(session.signOut).catch(() => toast('Could not sign out. Please try again.'));
  };
  const deleteData = async () => {
    if (!(await confirm({ title: 'Delete all your data?', text: 'This permanently deletes your account and, for you and your family, all medicines, records, attached files, journal, conversation and health details. Export a copy first if you might need it.', action: 'Delete everything', danger: true }))) return;
    try { await api.deleteAccount(); } catch (error) { return toast(messageOf(error)); }
    await leave(session.close).catch(() => undefined);
  };

  return (
    <>
      <Screen back title="Settings" subtitle={session.email || undefined}>
        <Section title="Appearance"><Chips label="Theme" options={themes} value={themeMode} onChange={setThemeMode} /></Section>
        <Section title="Vita Bot">
          <T variant="small" color="muted">Language for replies and voice questions. The rest of the app stays in English.</T>
          <Chips label="Vita Bot language" options={LANGUAGES} value={prefs.language} onChange={(language) => setPref('language', language)} />
          <Card><Toggle icon="volume-high" title="Read replies aloud" detail="Uses this device’s voice" value={prefs.speakReplies} onChange={(on) => setPref('speakReplies', on)} /></Card>
        </Section>
        <Section title="Medicines"><Card><Toggle icon="bell-outline" title="Dose reminders" detail={remindersSupported ? 'A notification at each medicine’s time' : 'Available in the phone app'} value={remindersSupported && prefs.reminders} onChange={setReminders} disabled={!remindersSupported} /></Card></Section>
        <Section title="People">
          <Card>
            <Row icon="account-multiple-outline" title="Family" detail="Look after someone else’s medicines and records" onPress={() => router.navigate('/family')} /><Divider />
            <Toggle icon="shield-account-outline" title="Share with healthcare providers" detail={error && !data ? 'Could not load this setting' : `Shows them ${whose} health details, medicines and visits. Journal, chat and bills stay private.`} value={data?.shared ?? false} onChange={setSharing} disabled={!data} /><Divider />
            <Row icon="comment-quote-outline" title="Feedback" detail="Tell us about your care or the app" onPress={() => router.navigate('/feedback')} />
            {data?.me.is_provider && <><Divider /><Row icon="hospital-box-outline" title="Provider area" detail="Shared patients and feedback" onPress={() => router.navigate('/provider')} /></>}
          </Card>
        </Section>
        <Section title="Account and data">
          <Card>
            <Row icon="lock-outline" title={session.hasPassword ? 'Change password' : 'Set a password'} onPress={() => setChanging(true)} /><Divider />
            <Row icon="download-outline" title={busy ? 'Preparing your data' : 'Export my data'} detail="Everything you’ve saved, as a JSON file" onPress={busy ? undefined : exportData} /><Divider />
            <Row icon="logout" title="Sign out" onPress={signOut} /><Divider />
            <Row icon="trash-can-outline" title="Delete all my data" danger onPress={deleteData} />
          </Card>
        </Section>
        <T variant="small" color="muted">VitaSync {Constants.expoConfig?.version}. Educational information only, not a medical device.</T>
        {data && <T variant="small" color="muted" selectable>Account ID: {data.me.id}</T>}
      </Screen>
      <Sheet visible={changing} title={session.hasPassword ? 'Change password' : 'Set a password'} onClose={() => setChanging(false)}>
        {changing && <PasswordForm existing={session.hasPassword} save={session.changePassword} onDone={() => { setChanging(false); toast('Password saved'); }} />}
      </Sheet>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <View style={{ gap: 10 }}><T variant="heading">{title}</T>{children}</View>;
}

function PasswordForm({ existing, save, onDone }: { existing: boolean; save: (current: string, next: string) => Promise<void>; onDone: () => void }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submit = async () => {
    if (existing && !current) return setError('Enter your current password.');
    if (next.length < 8) return setError('Use a longer password.');
    setBusy(true); setError(null);
    try { await save(current, next); onDone(); } catch (problem) {
      const clerk = (problem as { errors?: { longMessage?: string; message?: string }[] }).errors?.[0];
      setError(problem instanceof ApiError ? problem.message : clerk?.longMessage ?? clerk?.message ?? messageOf(problem));
      setBusy(false);
    }
  };
  return (
    <>
      {existing && <Field label="Current password" value={current} onChangeText={setCurrent} secureTextEntry autoCapitalize="none" autoComplete="current-password" />}
      <Field label="New password" value={next} onChangeText={setNext} secureTextEntry autoCapitalize="none" autoComplete="new-password" hint={`At least ${clerkEnabled ? 15 : 8} characters. Other devices will be signed out.`} onSubmitEditing={submit} />
      {error && <Notice tone="danger">{error}</Notice>}
      <Button title="Save password" onPress={submit} busy={busy} />
    </>
  );
}
