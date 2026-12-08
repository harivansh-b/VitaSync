import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSignIn, useSignUp, useSSO } from '@clerk/expo';
import AuthFrame from './AuthFrame';
import { Button, Field, T, Tap } from './kit';

type Result = Promise<{ error: unknown }>;
const reason = (error: unknown) => {
  const known = error as { longMessage?: string; message?: string; errors?: { longMessage?: string; message?: string }[] } | null;
  return known?.errors?.[0]?.longMessage || known?.longMessage || known?.message || 'Please try again.';
};
/** Clerk returns errors rather than throwing them. */
const must = async (result: Result) => { const { error } = await result; if (error) throw error; };

export default function ClerkCustomAuth({ mode }: { mode: 'signIn' | 'signUp' }) {
  return mode === 'signIn' ? <ClerkSignIn /> : <ClerkSignUp />;
}

function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = async (work: () => Promise<void>) => {
    setBusy(true); setError(null);
    try { await work(); } catch (problem) { setError(reason(problem)); } finally { setBusy(false); }
  };
  return { busy, error, setError, run };
}

function ClerkSignIn() {
  const { signIn } = useSignIn();
  const router = useRouter();
  const [step, setStep] = useState<'password' | 'code' | 'app' | 'reset'>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const form = useSubmit();
  const { setError, run } = form;

  const finish = async () => {
    if (signIn.status === 'complete') { await must(signIn.finalize()); router.replace('/'); return; }
    // A new device, or an account with two-step sign-in, needs a code as well.
    const factors = signIn.supportedSecondFactors.map((factor) => factor.strategy);
    setCode('');
    if (factors.includes('totp')) return setStep('app');
    if (!factors.includes('email_code')) throw new Error('This account needs a sign-in step the app doesn’t support. Sign in on the website instead.');
    await must(signIn.mfa.sendEmailCode());
    setStep('code');
  };
  const submit = () => {
    if (!email.trim() || !password) return setError('Enter your email and password.');
    void run(async () => { await must(signIn.password({ identifier: email.trim(), password })); await finish(); });
  };
  const confirm = () => {
    if (!code.trim()) return setError('Enter the code.');
    void run(async () => { await must(step === 'app' ? signIn.mfa.verifyTOTP({ code: code.trim() }) : signIn.mfa.verifyEmailCode({ code: code.trim() })); await finish(); });
  };
  const forgot = () => {
    if (!email.trim()) return setError('Enter your email first, then choose Forgot password.');
    void run(async () => {
      await must(signIn.create({ identifier: email.trim() }));
      await must(signIn.resetPasswordEmailCode.sendCode());
      setCode(''); setPassword(''); setStep('reset');
    });
  };
  const reset = () => {
    if (!code.trim() || !password) return setError('Enter the code and a new password.');
    void run(async () => {
      // A code works once, so a rejected password must not send it again.
      if (signIn.status !== 'needs_new_password') await must(signIn.resetPasswordEmailCode.verifyCode({ code: code.trim() }));
      await must(signIn.resetPasswordEmailCode.submitPassword({ password, signOutOfOtherSessions: true }));
      await finish();
    });
  };
  const restart = () => { void signIn.reset(); setCode(''); setPassword(''); setError(null); setStep('password'); };

  if (step !== 'password') {
    const subtitle = step === 'app' ? 'Enter the code from your authenticator app.' : `Enter the code we sent to ${email.trim()}.`;
    return (
      <AuthFrame {...form} title={step === 'reset' ? 'Reset your password' : 'Check it’s you'} subtitle={subtitle} action={step === 'reset' ? 'Save and sign in' : 'Continue'} onAction={step === 'reset' ? reset : confirm} extra={<TextLink title="Start again" onPress={restart} />}>
        <Field label="Code" value={code} onChangeText={setCode} keyboardType="number-pad" autoComplete="one-time-code" onSubmitEditing={step === 'reset' ? undefined : confirm} />
        {step === 'reset' && <Field label="New password" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" autoComplete="new-password" onSubmitEditing={reset} />}
      </AuthFrame>
    );
  }
  return (
    <AuthFrame {...form} title="Welcome back" subtitle="Sign in to see today’s plan." action="Sign in" onAction={submit} other="signUp" extra={<Social form={form} />}>
      <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
      <View>
        <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" autoComplete="current-password" onSubmitEditing={submit} />
        <TextLink title="Forgot password?" onPress={forgot} />
      </View>
    </AuthFrame>
  );
}

function ClerkSignUp() {
  const { signUp } = useSignUp();
  const router = useRouter();
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const form = useSubmit();
  const { setError, run } = form;
  const submit = () => {
    if (!firstName.trim() || !email.trim() || !password) return setError('Enter your first name, email and a password.');
    void run(async () => {
      await must(signUp.password({ firstName: firstName.trim(), emailAddress: email.trim(), password }));
      await must(signUp.verifications.sendEmailCode());
      setVerifying(true);
    });
  };
  const confirm = () => {
    if (!code.trim()) return setError('Enter the code from the email.');
    void run(async () => {
      if (signUp.status !== 'complete') await must(signUp.verifications.verifyEmailCode({ code: code.trim() }));
      await must(signUp.finalize());
      router.replace('/');
    });
  };
  if (verifying) {
    return (
      <AuthFrame {...form} title="Check your email" subtitle={`We sent a code to ${email.trim()}.`} action="Verify email" onAction={confirm} extra={<TextLink title="Use a different email" onPress={() => { setError(null); setCode(''); setVerifying(false); }} />}>
        <Field label="Verification code" value={code} onChangeText={setCode} keyboardType="number-pad" autoComplete="one-time-code" onSubmitEditing={confirm} />
      </AuthFrame>
    );
  }
  return (
    <AuthFrame {...form} title="Create your account" subtitle="Medicines, records and notes in one place." action="Create account" onAction={submit} other="signIn" extra={<Social form={form} />}>
      <Field label="First name" value={firstName} onChangeText={setFirstName} autoComplete="given-name" maxLength={80} />
      <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
      <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" autoComplete="new-password" hint="At least 15 characters" onSubmitEditing={submit} />
    </AuthFrame>
  );
}

const providers = [{ strategy: 'oauth_google', title: 'Continue with Google', icon: 'google' }, { strategy: 'oauth_apple', title: 'Continue with Apple', icon: 'apple' }] as const;

/** Works for new and existing accounts alike. */
function Social({ form }: { form: ReturnType<typeof useSubmit> }) {
  const { startSSOFlow } = useSSO();
  const router = useRouter();
  const start = (strategy: (typeof providers)[number]['strategy']) => void form.run(async () => {
    const { createdSessionId, setActive, authSessionResult } = await startSSOFlow({ strategy });
    if (createdSessionId && setActive) { await setActive({ session: createdSessionId }); router.replace('/'); return; }
    if (authSessionResult?.type === 'success') throw new Error('That account is missing details VitaSync needs. Sign up with your email instead.');
  });
  return <View style={{ gap: 10 }}>{providers.map((item) => <Button key={item.strategy} title={item.title} icon={item.icon} kind="quiet" onPress={() => start(item.strategy)} disabled={form.busy} />)}</View>;
}

function TextLink({ title, onPress }: { title: string; onPress: () => void }) {
  return <Tap onPress={onPress} style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}><T variant="label" color="primary">{title}</T></Tap>;
}
