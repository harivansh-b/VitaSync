import { Stack } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import SideMenu from '@/components/SideMenu';
import { Colors } from '@/constants/Colors';

export default function AppLayout() {
  return (
    <View style={styles.container}>
      <SideMenu />
      <View style={styles.content}>
        <Stack screenOptions={{ headerShown: false }} />
      </View>
    </View>
  );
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
});