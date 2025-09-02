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
                    <MaterialCommunityIcons 
                        name={item.icon} 
                        size={32} 
                        color={Colors.light.black} 
                    />
                </TouchableOpacity>
            ))}
        </View>
        
        <View style={styles.bottomContainer}>
             <TouchableOpacity 
                onPress={() => handlePress('/settings')} 
                style={[
                    styles.iconWrapper, 
                    pathname.endsWith('/settings') && styles.activeIcon
                ]}
             >
                <MaterialCommunityIcons 
                    name="cog-outline" 
                    size={32} 
                    color={Colors.light.black} 
                />
             </TouchableOpacity>
             
             <TouchableOpacity 
                onPress={handleLogout} 
                style={styles.iconWrapper}
             >
                <MaterialCommunityIcons 
                    name="logout" 
                    size={32} 
                    color={Colors.light.black} 
                />
             </TouchableOpacity>
        </View>
    </View>
  );
};

const styles = StyleSheet.create({
  sideMenu: {
    width: 80,
    backgroundColor: Colors.light.sidebar,
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRightWidth: 2,
    borderColor: Colors.light.black,
    height: '100%',
  },
  logo: { 
    width: 60, 
    height: 35, 
    marginBottom: 20,
    resizeMode: 'contain',
  },
  menuContainer: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingTop: 10,
  },
  bottomContainer: {
    justifyContent: 'flex-end',
  },
  iconWrapper: {
    marginVertical: 10,
    padding: 8,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    width: 50,
    height: 50,
  },
  activeIcon: {
    backgroundColor: Colors.light.white,
    shadowColor: Colors.light.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  }
});

export default SideMenu;