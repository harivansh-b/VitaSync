import React from 'react';
import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import { ClerkProvider } from '@clerk/expo';
import ClerkTokenBridge from '@/components/ClerkTokenBridge';
import { FeedbackProvider } from '@/components/Feedback';
import { ThemeProvider } from '@/components/ThemeContext';
import { PrefsProvider } from '@/lib/prefs';

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

function AppStack() {
  const [loaded, failed] = useFonts({
    'SpaceGrotesk-Regular': require('../assets/fonts/SpaceGrotesk-Regular.ttf'),
    'SpaceGrotesk-Medium': require('../assets/fonts/SpaceGrotesk-Medium.ttf'),
    'SpaceGrotesk-Bold': require('../assets/fonts/SpaceGrotesk-Bold.ttf'),
  });
  if (!loaded && !failed) return null;
  return (
    <ThemeProvider>
      <PrefsProvider>
        <FeedbackProvider>
          <Stack screenOptions={{ headerShown: false }}><Stack.Screen name="(auth)" /><Stack.Screen name="(app)" /></Stack>
        </FeedbackProvider>
      </PrefsProvider>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  if (!publishableKey) return <AppStack />;
  return <ClerkProvider publishableKey={publishableKey}><ClerkTokenBridge /><AppStack /></ClerkProvider>;
}
