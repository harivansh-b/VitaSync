import React from 'react';
import { View, TouchableOpacity, StyleSheet, Image, Text } from 'react-native';
import { Link, usePathname, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';

const SideMenu = () => {
  const router = useRouter();
  const pathname = usePathname();

  const menuItems = [
    { 
      icon: 'robot-outline', 
      screen: '/', 
      iconStyle: styles.botIcon,
      iconColor: '#0066CC' // Blue icon on light blue background
    },
    { 
      icon: 'stethoscope', 
      screen: '/consultation', 
      iconStyle: styles.consultationIcon,
      iconColor: '#666666' // Dark gray icon on white background
    },
    { 
      icon: 'pill', 
      screen: '/medication', 
      iconStyle: styles.medicationIcon,
      iconColor: '#FFFFFF' // White icon on pink background
    },
    { 
      icon: 'receipt', 
      screen: '/medicalBills', 
      iconStyle: styles.billsIcon,
      iconColor: '#FFFFFF' // White icon on black background
    },
    { 
      icon: 'book-open-page-variant', 
      screen: '/journal', 
      iconStyle: styles.journalIcon,
      iconColor: '#FFFFFF' // White icon on purple background
    },
    { 
      icon: 'chart-line', 
      screen: '/healthDetails', 
      iconStyle: styles.healthIcon,
      iconColor: '#6A5ACD' // Purple icon on light purple background
    },
  ];

  const handlePress = (screen: string) => {
    router.replace(`/(app)${screen}`);
  };

  const handleLogout = () => {
    router.replace('/login');
  }

  return (
    <View style={styles.sideMenu}>
      {/* Logo Section */}
      <View style={styles.logoContainer}>
        <View style={styles.logoBackground}>
          <MaterialCommunityIcons 
            name="heart-pulse" 
            size={24} 
            color="#00D4AA" 
          />
        </View>
        <Text style={styles.logoText}>VitaSync</Text>
      </View>

      {/* Menu Items */}
      <View style={styles.menuContainer}>
        {menuItems.map((item) => (
          <TouchableOpacity
            key={item.screen}
            onPress={() => handlePress(item.screen)}
            style={[
              styles.iconWrapper,
              pathname.endsWith(item.screen) && styles.activeIcon
            ]}
          >
            <View style={[styles.iconBackground, item.iconStyle]}>
              <MaterialCommunityIcons
                name={item.icon}
                size={28}
                color={item.iconColor}
              />
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Bottom Section */}
      <View style={styles.bottomContainer}>
        <TouchableOpacity
          onPress={() => handlePress('/settings')}
          style={[
            styles.iconWrapper,
            pathname.endsWith('/settings') && styles.activeIcon
          ]}
        >
          <View style={styles.settingsIconBackground}>
            <MaterialCommunityIcons
              name="cog"
              size={28}
              color="#666666"
            />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleLogout}
          style={styles.iconWrapper}
        >
          <View style={styles.logoutIconBackground}>
            <MaterialCommunityIcons
              name="arrow-right-box"
              size={28}
              color="#FFFFFF"
            />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  sideMenu: {
    width: 80,
    backgroundColor: '#00FFFF', // Bright cyan background to match images
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '100%',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  logoBackground: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  logoText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#000000',
  },
  menuContainer: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingTop: 20,
    gap: 20,
  },
  bottomContainer: {
    justifyContent: 'flex-end',
    gap: 15,
  },
  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  activeIcon: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  iconBackground: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botIcon: {
    backgroundColor: '#E8F4FD', // Light blue background
  },
  consultationIcon: {
    backgroundColor: '#F8F9FA', // Very light gray background
  },
  medicationIcon: {
    backgroundColor: '#FF1493', // Bright pink background
  },
  billsIcon: {
    backgroundColor: '#2C3E50', // Dark blue-gray background
  },
  journalIcon: {
    backgroundColor: '#8B5CF6', // Purple background for journal
  },
  healthIcon: {
    backgroundColor: '#F0E6FF', // Very light purple background
  },
  settingsIconBackground: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutIconBackground: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FF4757',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default SideMenu;