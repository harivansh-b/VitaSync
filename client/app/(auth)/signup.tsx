import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import ClerkPreview from '../../components/ClerkPreview';

export default function SignupScreen() {
  if (!process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY) return <View style={styles.missing}><Text style={styles.title}>Clerk is not configured</Text><Text style={styles.copy}>Add EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY to client/.env.local and restart Expo.</Text></View>;
  return <ClerkPreview mode="signUp" />;
}

const styles = StyleSheet.create({ missing: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#F4F8F7' }, title: { color: '#19383D', fontSize: 20, fontWeight: '800' }, copy: { color: '#6D8587', textAlign: 'center', marginTop: 8, lineHeight: 20 } });
