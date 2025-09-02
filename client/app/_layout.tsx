// app/_layout.tsx
import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import { ThemeProvider } from '@/components/ThemeContext';

export default function RootLayout() {
  // Simple check, in a real app you'd use a state management library
  const isAuthenticated = false;

  return (
    <ThemeProvider>
      {/* For this example, we always start at the auth flow. */}
      {/* In a real app, you'd have a provider here to check for a token */}
      {/* and conditionally render '(app)' or '(auth)'. */}
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(app)" />
      </Stack>
    </ThemeProvider>
  );
}