// components/ThemeContext.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  ColorSchemeName,
  useColorScheme,
  StatusBar
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '@/constants/Colors';

interface ThemeContextType {
  isDarkMode: boolean;
  toggleTheme: () => void;
  colors: typeof Colors.light | typeof Colors.dark;
  setThemeMode: (mode: 'light' | 'dark' | 'system') => void;
  themeMode: 'light' | 'dark' | 'system';
  isLoading: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<'light' | 'dark' | 'system'>('system');
  const [isDarkMode, setIsDarkMode] = useState(false); // Initialize with false instead of relying on systemColorScheme
  const [isLoading, setIsLoading] = useState(true);

  // Load theme preference on mount
  useEffect(() => {
    loadThemePreference();
  }, []);

  // Update theme when system theme changes (only if in system mode)
  useEffect(() => {
    if (themeMode === 'system' && systemColorScheme !== null) {
      setIsDarkMode(systemColorScheme === 'dark');
    }
  }, [systemColorScheme, themeMode]);

  const loadThemePreference = async () => {
    try {
      setIsLoading(true);
      const savedTheme = await AsyncStorage.getItem('themeMode');
      
      if (savedTheme && ['light', 'dark', 'system'].includes(savedTheme)) {
        const theme = savedTheme as 'light' | 'dark' | 'system';
        setThemeModeState(theme);
        
        if (theme === 'system') {
          setIsDarkMode(systemColorScheme === 'dark');
        } else {
          setIsDarkMode(theme === 'dark');
        }
      } else {
        // Default to system theme if no preference saved
        setThemeModeState('system');
        setIsDarkMode(systemColorScheme === 'dark');
      }
    } catch (error) {
      console.log('Error loading theme preference:', error);
      // Fallback to system theme
      setThemeModeState('system');
      setIsDarkMode(systemColorScheme === 'dark');
    } finally {
      setIsLoading(false);
    }
  };

  const saveThemePreference = async (mode: 'light' | 'dark' | 'system') => {
    try {
      await AsyncStorage.setItem('themeMode', mode);
    } catch (error) {
      console.log('Error saving theme preference:', error);
    }
  };

  const toggleTheme = () => {
    const newMode = isDarkMode ? 'light' : 'dark';
    setThemeMode(newMode);
  };

  const setThemeMode = (mode: 'light' | 'dark' | 'system') => {
    setThemeModeState(mode);
    saveThemePreference(mode);
    
    if (mode === 'system') {
      setIsDarkMode(systemColorScheme === 'dark');
    } else {
      setIsDarkMode(mode === 'dark');
    }
  };

  const colors = isDarkMode ? Colors.dark : Colors.light;

  const contextValue: ThemeContextType = {
    isDarkMode,
    toggleTheme,
    colors,
    setThemeMode,
    themeMode,
    isLoading,
  };

  return (
    <ThemeContext.Provider value={contextValue}>
      <StatusBar 
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
        translucent={false}
      />
      {children}
    </ThemeContext.Provider>
  );
};

export const getThemeColors = (isDark: boolean) => {
  return isDark ? Colors.dark : Colors.light;
};

export const createThemedStyles = (styleFunction: (colors: any) => any) => {
  return (isDark: boolean) => styleFunction(getThemeColors(isDark));
};