import React from 'react';
import { View, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Link, usePathname, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';

const SideMenu = () => {
  const router = useRouter();
  const pathname = usePathname();

  const menuItems = [
    { icon: 'robot-outline', screen: '/' },
    { icon: 'text-box-search-outline', screen: '/consultation' },
    { icon: 'medical-bag', screen: '/medication' },
    { icon: 'receipt', screen: '/medicalBills' },
    { icon: 'file-chart-outline', screen: '/healthDetails' },
    { icon: 'head-heart-outline', screen: '/mentalHealth' },
  ];

  const bottomItems = [
    { icon: 'cog-outline', screen: '/settings' },
    { icon: 'logout', screen: '/login' },
  ];

  const handlePress = (screen: string) => {
    // Replace to prevent building up a stack of pages within the (app) group
    router.replace(`/(app)${screen}`);
  };

  const handleLogout = () => {
    // Replace to the login route, clearing the app stack
    router.replace('/login');
  }

  return (
    <View style={styles.sideMenu}>
        <Image source={require('../assets/images/logo.png')} style={styles.logo} />
        <View>
            {menuItems.map((item) => (
                <TouchableOpacity key={item.screen} onPress={() => handlePress(item.screen)} style={[styles.iconWrapper, pathname.endsWith(item.screen) && styles.activeIcon]}>
                    <MaterialCommunityIcons name={item.icon} size={35} color={Colors.light.black} />
                </TouchableOpacity>
            ))}
        </View>
        <View>
             <TouchableOpacity onPress={() => handlePress('/settings')} style={[styles.iconWrapper, pathname.endsWith('/settings') && styles.activeIcon]}>
                <MaterialCommunityIcons name="cog-outline" size={35} color={Colors.light.black} />
             </TouchableOpacity>
             <TouchableOpacity onPress={handleLogout} style={styles.iconWrapper}>
                <MaterialCommunityIcons name="logout" size={35} color={Colors.light.black} />
             </TouchableOpacity>
        </View>
    </View>
  );
};

const styles = StyleSheet.create({
  sideMenu: {
    width: 80,
    backgroundColor: Colors.light.primary,
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRightWidth: 2,
    borderColor: Colors.light.black,
  },
  logo: { width: 40, height: 40, marginBottom: 20 },
  iconWrapper: {
    marginVertical: 12,
    padding: 5,
    borderRadius: 10,
  },
  activeIcon: {
      backgroundColor: 'rgba(0, 0, 0, 0.1)',
  }
});

export default SideMenu;