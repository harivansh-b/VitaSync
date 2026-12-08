import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Notice, T, Tap } from './kit';
import Logo from './Logo';
import { useTheme } from './ThemeContext';

export default function AuthFrame({ title, subtitle, children, action, onAction, busy, error, other, extra }: {
  title: string; subtitle: string; children: React.ReactNode; action: string; onAction: () => void; busy: boolean; error: string | null; other?: 'signIn' | 'signUp'; extra?: React.ReactNode;
}) {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.screen}>
          <View style={{ marginLeft: -6 }}><Logo size={76} /></View>
          <View style={{ gap: 4 }}><T variant="title">{title}</T><T color="muted">{subtitle}</T></View>
          {children}
          {error && <Notice tone="danger">{error}</Notice>}
          <Button title={action} onPress={onAction} busy={busy} />
          {extra}
          {other && <View style={styles.footer}>
            <T variant="small" color="muted">{other === 'signUp' ? 'New to VitaSync?' : 'Already have an account?'}</T>
            <Tap role="link" onPress={() => router.replace(other === 'signUp' ? '/signup' : '/login')} style={styles.link}><T variant="label" color="primary">{other === 'signUp' ? 'Create an account' : 'Sign in'}</T></Tap>
          </View>}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1, justifyContent: 'center', width: '100%', maxWidth: 440, alignSelf: 'center', padding: 24, gap: 18 },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 },
  link: { minHeight: 44, justifyContent: 'center' },
});
