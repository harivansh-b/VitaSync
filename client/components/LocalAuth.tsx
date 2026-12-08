import React, { useState } from 'react';
import { messageOf } from '@/lib/api';
import { localAuth } from '@/lib/session';
import AuthFrame from './AuthFrame';
import { Field } from './kit';

/** Sign-in with the server's built-in accounts, for running without Clerk. */
export default function LocalAuth({ mode }: { mode: 'signIn' | 'signUp' }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const creating = mode === 'signUp';

  const submit = async () => {
    if (!email.trim() || !password || (creating && name.trim().length < 2)) return setError('Fill in every field to continue.');
    if (creating && password.length < 8) return setError('Use a password with at least 8 characters.');
    setBusy(true); setError(null);
    try { await (creating ? localAuth.signUp(name.trim(), email.trim(), password) : localAuth.signIn(email.trim(), password)); }
    catch (problem) { setError(messageOf(problem)); setBusy(false); }
  };

  return (
    <AuthFrame title={creating ? 'Create your account' : 'Welcome back'} subtitle={creating ? 'Medicines, records and notes in one place.' : 'Sign in to see today’s plan.'} action={creating ? 'Create account' : 'Sign in'} onAction={submit} busy={busy} error={error} other={creating ? 'signIn' : 'signUp'}>
      {creating && <Field label="Name" value={name} onChangeText={setName} autoComplete="name" maxLength={40} />}
      <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
      <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" autoComplete={creating ? 'new-password' : 'current-password'} onSubmitEditing={submit} />
    </AuthFrame>
  );
}
