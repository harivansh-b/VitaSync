import React from 'react';
import { StyleSheet, View } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, T, Tap, type IconName } from './kit';
import Logo from './Logo';
import { useTheme } from './ThemeContext';

type Destination = { href: '/' | '/chat' | '/medication' | '/records' | '/journal' | '/healthDetails' | '/family' | '/settings'; label: string; icon: IconName; active: IconName };
const main: Destination[] = [
  { href: '/', label: 'Today', icon: 'calendar-today-outline', active: 'calendar-today' },
  { href: '/chat', label: 'Ask', icon: 'message-text-outline', active: 'message-text' },
  { href: '/medication', label: 'Medicines', icon: 'pill', active: 'pill' },
  { href: '/records', label: 'Records', icon: 'folder-outline', active: 'folder' },
  { href: '/journal', label: 'Journal', icon: 'notebook-outline', active: 'notebook' },
];
const more: Destination[] = [
  { href: '/healthDetails', label: 'Health details', icon: 'heart-pulse', active: 'heart-pulse' },
  { href: '/family', label: 'Family', icon: 'account-multiple-outline', active: 'account-multiple' },
  { href: '/settings', label: 'Settings', icon: 'cog-outline', active: 'cog' },
];

/** A labelled rail on wide screens and a five-tab bar on phones. */
export default function Nav({ compact }: { compact: boolean }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();

  const link = (item: Destination) => {
    const on = pathname === item.href;
    return (
      <Tap key={item.href} onPress={() => router.navigate(item.href)} role="link" aria-current={on ? 'page' : undefined} accessibilityLabel={item.label} accessibilityState={{ selected: on }} depth={0.94}
        style={compact ? styles.tab : [styles.railLink, on && { backgroundColor: colors.soft }]}>
        <View style={compact && [styles.tabIcon, on && { backgroundColor: colors.soft }]}><Icon name={on ? item.active : item.icon} size={22} color={on ? colors.primary : colors.muted} /></View>
        <T variant="label" color={on ? 'primary' : 'muted'} style={compact && styles.tabLabel} numberOfLines={1} maxFontSizeMultiplier={compact ? 1.2 : undefined}>{item.label}</T>
      </Tap>
    );
  };

  if (compact) return <View role="navigation" style={[styles.bar, { backgroundColor: colors.card, borderColor: colors.border, paddingBottom: 6 + insets.bottom }]}>{main.map(link)}</View>;
  return (
    <View role="navigation" style={[styles.rail, { backgroundColor: colors.card, borderColor: colors.border, paddingTop: 22 + insets.top }]}>
      <View style={styles.brand}><Logo size={38} /><T variant="heading">VitaSync</T></View>
      {main.map(link)}
      <View style={{ flex: 1 }} />
      {more.map(link)}
    </View>
  );
}

const styles = StyleSheet.create({
  rail: { width: 216, borderRightWidth: 1, padding: 14, gap: 4 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingLeft: 6, marginBottom: 20 },
  railLink: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46, borderRadius: 14, paddingHorizontal: 14 },
  bar: { flexDirection: 'row', borderTopWidth: 1, paddingTop: 6, paddingHorizontal: 4 },
  tab: { flex: 1, minWidth: 0, alignItems: 'center', gap: 2, minHeight: 52 },
  tabIcon: { width: 52, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  tabLabel: { fontSize: 12, lineHeight: 16 },
});
