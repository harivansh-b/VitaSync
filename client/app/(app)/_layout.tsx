import React from 'react';
import { Redirect, Tabs, useRouter } from 'expo-router';
import { View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Nav from '@/components/Nav';
import Splash from '@/components/Splash';
import { T, Tap } from '@/components/kit';
import { useTheme } from '@/components/ThemeContext';
import { usePerson } from '@/lib/person';
import { useSession } from '@/lib/session';

/** Expo Router 58 only shows screens that the layout declares. */
const screens = ['index', 'chat', 'medication', 'records', 'journal', 'healthDetails', 'symptoms', 'settings', 'family', 'feedback', 'provider'] as const;

export default function AppLayout() {
  const { colors } = useTheme();
  const router = useRouter();
  const { ready, signedIn } = useSession();
  const { ready: personReady, person } = usePerson();
  const compact = useWindowDimensions().width < 760;
  if (!ready || !personReady) return <Splash />;
  if (!signedIn) return <Redirect href="/login" />;
  return (
    <View style={{ flex: 1, flexDirection: compact ? 'column' : 'row', backgroundColor: colors.background }}>
      {!compact && <Nav compact={false} />}
      <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }}>
        {person && (
          <Tap onPress={() => router.navigate('/family')} accessibilityLabel={`Viewing ${person.name}. Switch person`} depth={1} style={{ backgroundColor: colors.soft, flexDirection: 'row', justifyContent: 'center', gap: 8, minHeight: 44, alignItems: 'center', paddingHorizontal: 20 }}>
            <T variant="label" numberOfLines={1} style={{ flexShrink: 1 }}>Viewing {person.name}</T><T variant="label" color="primary">Switch</T>
          </Tap>
        )}
        {/* The key starts every screen afresh, so one person's records never show under another's name. */}
        <Tabs key={person?.id ?? 'self'} backBehavior="history" tabBar={() => null} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}>
          {screens.map((name) => <Tabs.Screen key={name} name={name} />)}
        </Tabs>
      </SafeAreaView>
      {compact && <Nav compact />}
    </View>
  );
}
