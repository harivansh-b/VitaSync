// app/_layout.tsx
import { Stack } from 'expo-router';
import { ThemeProvider } from '@/components/ThemeContext';
import { ClerkProvider } from '@clerk/expo';
import ClerkTokenBridge from '@/components/ClerkTokenBridge';

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

function AppStack() {
  return <ThemeProvider><Stack screenOptions={{ headerShown: false }}><Stack.Screen name="(auth)" /><Stack.Screen name="(app)" /></Stack></ThemeProvider>;
}

export default function RootLayout() {
  if (!publishableKey) return <AppStack />;
  return <ClerkProvider publishableKey={publishableKey}><ClerkTokenBridge /><AppStack /></ClerkProvider>;
}
