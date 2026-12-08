import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import Logo from './Logo';
import { useTheme } from './ThemeContext';

export default function Splash() {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20, backgroundColor: colors.background }}>
      <Logo size={84} />
      <ActivityIndicator color={colors.primary} accessibilityLabel="Loading" />
    </View>
  );
}
