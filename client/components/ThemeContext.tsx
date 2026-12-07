import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Animated, StatusBar, StyleSheet, useColorScheme } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors, type Palette } from '@/constants/Colors';

export type ThemeMode = 'light' | 'dark' | 'system';
type ThemeContextType = { isDarkMode: boolean; colors: Palette; themeMode: ThemeMode; setThemeMode: (mode: ThemeMode) => void };

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
};

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const [themeMode, setMode] = useState<ThemeMode>('system');

  useEffect(() => {
    AsyncStorage.getItem('themeMode').then((saved) => {
      if (saved === 'light' || saved === 'dark' || saved === 'system') setMode(saved);
    }).catch(() => undefined);
  }, []);

  const isDarkMode = themeMode === 'system' ? system === 'dark' : themeMode === 'dark';
  const colors = isDarkMode ? Colors.dark : Colors.light;
  const setThemeMode = (mode: ThemeMode) => {
    setMode(mode);
    AsyncStorage.setItem('themeMode', mode).catch(() => undefined);
  };

  return (
    <ThemeContext.Provider value={{ isDarkMode, colors, themeMode, setThemeMode }}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      {children}
      <ThemeFade isDark={isDarkMode} />
    </ThemeContext.Provider>
  );
}

/** Covers the screen in the old background and fades it away, so a theme change never flashes. */
function ThemeFade({ isDark }: { isDark: boolean }) {
  const reduced = useReducedMotion();
  const [opacity] = useState(() => new Animated.Value(0));
  const previous = useRef(isDark);
  useEffect(() => {
    if (previous.current === isDark) return;
    previous.current = isDark;
    if (reduced) return;
    opacity.setValue(1);
    Animated.timing(opacity, { toValue: 0, duration: 320, useNativeDriver: true }).start();
  }, [isDark, opacity, reduced]);
  const old = isDark ? Colors.light.background : Colors.dark.background;
  return <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: old, opacity, pointerEvents: 'none' }]} />;
}
