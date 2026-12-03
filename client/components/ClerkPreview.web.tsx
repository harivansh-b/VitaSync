import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SignIn, SignUp } from '@clerk/expo/web';

export default function ClerkPreview({ mode }: { mode: 'signIn' | 'signUp' }) {
  return <View style={styles.container}>{mode === 'signIn' ? <SignIn routing="hash" signUpUrl="/signup" /> : <SignUp routing="hash" signInUrl="/login" />}</View>;
}

const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: '#F4F8F7', alignItems: 'center', justifyContent: 'center', padding: 20 } });
