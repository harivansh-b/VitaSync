import React from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useReducedMotion, ZoomIn } from 'react-native-reanimated';
import { Icon, Tap } from './kit';
import { useTheme } from './ThemeContext';

export default function DoseCheck({ taken, name, onChange }: { taken: boolean; name: string; onChange: (taken: boolean) => void }) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  return (
    <Tap role="checkbox" aria-checked={taken} accessibilityLabel={`${name} taken today`} onPress={() => onChange(!taken)} hitSlop={6} depth={0.86}
      style={[styles.box, { borderColor: taken ? colors.primary : colors.outline, backgroundColor: taken ? colors.primary : 'transparent' }]}>
      {taken && <Animated.View entering={reduced ? undefined : ZoomIn.duration(160)}><Icon name="check-bold" size={18} color={colors.onPrimary} /></Animated.View>}
    </Tap>
  );
}

const styles = StyleSheet.create({ box: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, alignItems: 'center', justifyContent: 'center' } });
