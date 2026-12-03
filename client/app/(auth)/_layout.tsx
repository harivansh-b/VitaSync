import { Redirect, Stack } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { useAuth } from '@clerk/expo';

const clerkEnabled = Boolean(process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY);

function AuthStack() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="signup" />
    </Stack>
  );
}

function ClerkAuthLayout() {
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) return <View style={styles.loading}><Text style={styles.text}>Loading secure session…</Text></View>;
  if (isSignedIn) return <Redirect href="/(app)" />;
  return <AuthStack />;
}

export default function AuthLayout() {
  return clerkEnabled ? <ClerkAuthLayout /> : <AuthStack />;
}

const styles = StyleSheet.create({ loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F4F8F7' }, text: { color: '#19383D', fontSize: 14, fontWeight: '600' } });
