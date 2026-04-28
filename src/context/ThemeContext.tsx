import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { ThemeColors, LightColors, DarkColors } from '../constants/colors';

const THEME_KEY = 'oim_night_mode';

interface ThemeContextValue {
  isDark: boolean;
  toggle: () => void;
  colors: ThemeColors;
}

const ThemeContext = createContext<ThemeContextValue>({
  isDark: false,
  toggle: () => {},
  colors: LightColors,
});

export function ThemeProvider({ children }: { children: React.ReactNode }): React.ReactElement {
  const [isDark, setIsDark] = useState(false);

  // Load saved preference on mount
  useEffect(() => {
    SecureStore.getItemAsync(THEME_KEY).then(val => {
      if (val === 'true') setIsDark(true);
    });
  }, []);

  const toggle = useCallback(() => {
    setIsDark(prev => {
      const next = !prev;
      // Persist preference across app restarts
      SecureStore.setItemAsync(THEME_KEY, String(next));
      return next;
    });
  }, []);

  return (
    <ThemeContext.Provider value={{ isDark, toggle, colors: isDark ? DarkColors : LightColors }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
