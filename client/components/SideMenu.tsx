import React from 'react';
import { View, TouchableOpacity, StyleSheet, Text } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const SideMenu = () => {
  const router = useRouter();
  const pathname = usePathname();

  const menuItems = [
    { icon: 'robot-outline', screen: '/', bg: '#E8F4FD', color: '#0066CC' },
    { icon: 'stethoscope', screen: '/consultation', bg: '#F8F9FA', color: '#666666' },
    { icon: 'pill', screen: '/medication', bg: '#FF1493', color: '#FFFFFF' },
    { icon: 'receipt', screen: '/medicalBills', bg: '#2C3E50', color: '#FFFFFF' },
    { icon: 'book-open-page-variant', screen: '/journal', bg: '#8B5CF6', color: '#FFFFFF' },
    { icon: 'chart-line', screen: '/healthDetails', bg: '#F0E6FF', color: '#6A5ACD' },
  ];

  const handlePress = (screen) => router.replace(`/(app)${screen}`);
  const handleLogout = () => router.replace('/login');

  const renderIcon = (icon, bg, color, onPress) => (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.iconWrapper, pathname.endsWith(icon.screen || '') && styles.active]}
    >
      <View style={[styles.iconBg, { backgroundColor: bg }]}>
        <MaterialCommunityIcons name={icon} size={24} color={color} />
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Logo */}
      <View style={styles.logo}>
        <View style={styles.logoBg}>
          <MaterialCommunityIcons name="heart-pulse" size={20} color="#00D4AA" />
        </View>
        <Text style={styles.logoText}>VitaSync</Text>
      </View>

      {/* Menu Items */}
      <View style={styles.menu}>
        {menuItems.map((item) => (
          <TouchableOpacity
            key={item.screen}
            onPress={() => handlePress(item.screen)}
            style={[styles.iconWrapper, pathname.endsWith(item.screen) && styles.active]}
          >
            <View style={[styles.iconBg, { backgroundColor: item.bg }]}>
              <MaterialCommunityIcons name={item.icon} size={24} color={item.color} />
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Bottom Actions */}
      <View style={styles.bottom}>
        {renderIcon('cog', '#F5F5F5', '#666666', () => handlePress('/settings'))}
        {renderIcon('arrow-right-box', '#FF4757', '#FFFFFF', handleLogout)}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 70,
    backgroundColor: '#00FFFF',
    paddingVertical: 15,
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
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  logoText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#000000',
  },
  menu: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingTop: 15,
    gap: 15,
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
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  iconBg: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default SideMenu;