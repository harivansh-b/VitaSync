import { Redirect, Stack } from 'expo-router';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import SideMenu from '@/components/SideMenu';
import { Colors } from '@/constants/Colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@clerk/expo';

const clerkEnabled = Boolean(process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY);

function AppShell() {
  const { width } = useWindowDimensions();
  const compact = width < 700;
  return (
    <SafeAreaView edges={['top', 'bottom']} style={[styles.container, compact && styles.compactContainer]}>
      {!compact && <SideMenu />}
      <View style={styles.content}>
        <Stack screenOptions={{ headerShown: false }} />
      </View>
      {compact && <SideMenu compact />}
    </SafeAreaView>
  );
}

function ProtectedAppLayout() {
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) return <View style={styles.loading}><Text style={styles.loadingText}>Loading secure session…</Text></View>;
  if (!isSignedIn) return <Redirect href="/(auth)/login" />;
  return <AppShell />;
}

export default function AppLayout() {
  return clerkEnabled ? <ProtectedAppLayout /> : <AppShell />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: Colors.light.background,
  },
  content: {
    flex: 1,
  },
  compactContainer: {
    flexDirection: 'column',
  },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.light.background },
  loadingText: { color: Colors.light.text, fontSize: 14, fontWeight: '600' },
});
