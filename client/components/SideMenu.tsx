import React from 'react';
import { View, TouchableOpacity, StyleSheet, Text } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import { api } from '@/lib/api';
import { useClerk } from '@clerk/expo';

const clerkEnabled = Boolean(process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY);

const SideMenu = ({ compact = false }: { compact?: boolean }) => {
  const router = useRouter();
  const pathname = usePathname();

  const menuItems = [
    { icon: 'robot-outline', screen: '/', bg: '#D7F1ED', color: Colors.light.primary },
    { icon: 'stethoscope', screen: '/consultation', bg: '#D7F1ED', color: Colors.light.primary },
    { icon: 'pill', screen: '/medication', bg: '#D7F1ED', color: Colors.light.primary },
    { icon: 'receipt', screen: '/medicalBills', bg: '#D7F1ED', color: Colors.light.primary },
    { icon: 'book-open-page-variant', screen: '/journal', bg: '#D7F1ED', color: Colors.light.primary },
    { icon: 'chart-line', screen: '/healthDetails', bg: '#D7F1ED', color: Colors.light.primary },
  ];

  const handlePress = (screen: string) => router.replace(`/(app)${screen}` as any);
  const handleLogout = async () => { await api.logout(); router.replace('/login'); };

  const renderIcon = (icon: string, route: string, bg: string, color: string, onPress: () => void) => (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.iconWrapper, pathname.endsWith(route) && styles.active]}
    >
      <View style={[styles.iconBg, { backgroundColor: bg }]}>
          <MaterialCommunityIcons name={icon as any} size={24} color={color} />
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, compact && styles.compactContainer]}>
      {/* Logo */}
      {!compact && <View style={styles.logo}>
        <View style={styles.logoBg}>
          <MaterialCommunityIcons name="heart-pulse" size={20} color="#0F766E" />
        </View>
        <Text style={styles.logoText}>VitaSync</Text>
      </View>}

      {/* Menu Items */}
      <View style={[styles.menu, compact && styles.compactMenu]}>
        {menuItems.map((item) => (
          <TouchableOpacity
            key={item.screen}
            onPress={() => handlePress(item.screen)}
            style={[styles.iconWrapper, pathname.endsWith(item.screen) && styles.active]}
          >
            <View style={[styles.iconBg, { backgroundColor: item.bg }]}>
              <MaterialCommunityIcons name={item.icon as any} size={24} color={item.color} />
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Bottom Actions */}
      <View style={[styles.bottom, compact && styles.compactBottom]}>
        {renderIcon('cog', '/settings', '#E7EEF6', '#3B628A', () => handlePress('/settings'))}
        {clerkEnabled ? <ClerkLogoutIcon compact={compact} /> : renderIcon('arrow-right-box', '/login', '#FCE0E0', '#C54E5A', handleLogout)}
      </View>
    </View>
  );
};

function ClerkLogoutIcon({ compact }: { compact: boolean }) {
  const { signOut } = useClerk();
  const router = useRouter();
  return <TouchableOpacity onPress={async () => { await signOut(); await api.logout(); router.replace('/login'); }} style={[styles.iconWrapper, compact && styles.compactIconWrapper]}><View style={[styles.iconBg, { backgroundColor: '#D7F1ED' }]}><MaterialCommunityIcons name="logout" size={24} color={Colors.light.primary} /></View></TouchableOpacity>;
}

const styles = StyleSheet.create({
  container: {
    width: 78,
    backgroundColor: Colors.light.sidebar,
    paddingVertical: 22,
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '100%',
  },
  logo: {
    alignItems: 'center',
    marginBottom: 15,
  },
  logoBg: {
    width: 35,
    height: 35,
    borderRadius: 17.5,
    backgroundColor: '#E7F4F1',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  logoText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#E7F4F1',
  },
  menu: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingTop: 15,
    gap: 14,
  },
  bottom: {
    gap: 12,
  },
  iconWrapper: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  active: {
    backgroundColor: 'rgba(231, 244, 241, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(231, 244, 241, 0.28)',
  },
  iconBg: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactContainer: {
    width: '100%',
    height: 76,
    paddingVertical: 8,
    paddingHorizontal: 6,
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: 'rgba(231, 244, 241, 0.16)',
  },
  compactMenu: {
    flex: 1,
    paddingTop: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 0,
  },
  compactBottom: {
    flexDirection: 'row',
    gap: 2,
  },
  compactIconWrapper: { width: 44, height: 50 },
});

export default SideMenu;
