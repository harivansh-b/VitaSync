import React from 'react';
import { ScrollView } from 'react-native';
import { SignIn, SignUp } from '@clerk/expo/web';
import Logo from './Logo';
import { useTheme } from './ThemeContext';

export default function ClerkPreview({ mode }: { mode: 'signIn' | 'signUp' }) {
  const { colors } = useTheme();
  const appearance = {
    // Our mark sits above the card, so the dashboard's copy would be a second logo.
    elements: { logoBox: { display: 'none' } },
    variables: {
      colorPrimary: colors.primary, colorBackground: colors.card, colorForeground: colors.text, colorMutedForeground: colors.muted, colorNeutral: colors.text,
      colorInput: colors.background, colorInputForeground: colors.text, colorPrimaryForeground: colors.onPrimary, borderRadius: '14px', fontFamily: 'SpaceGrotesk-Regular, sans-serif',
    },
  };
  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 20, gap: 16 }}>
      <Logo size={76} />
      {mode === 'signIn' ? <SignIn routing="hash" signUpUrl="/signup" appearance={appearance} /> : <SignUp routing="hash" signInUrl="/login" appearance={appearance} />}
    </ScrollView>
  );
}
