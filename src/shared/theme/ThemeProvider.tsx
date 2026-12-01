import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { createContext, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View, useColorScheme } from 'react-native';

import { resolveAppearance, restoreAppearance, saveAppearance, type Appearance, type ColorMode } from './appearance';
import { palettes, type Palette } from './tokens';

type Theme = {
  preference: Appearance;
  mode: ColorMode;
  colors: Palette;
  saveError: boolean;
  setAppearance: (preference: Appearance) => void;
};

const ThemeContext = createContext<Theme | null>(null);

export function useAppTheme() {
  const theme = useContext(ThemeContext);
  if (theme === null) throw new Error('GlobeGo theme provider is missing.');
  return theme;
}

export function createThemedStyles<T>(create: (colors: Palette) => T) {
  const sheets = { light: create(palettes.light), dark: create(palettes.dark) };
  return function useThemedStyles() {
    const { colors, mode } = useAppTheme();
    return { colors, styles: sheets[mode] };
  };
}

export function ThemeProvider({ children }: PropsWithChildren) {
  const [preference, setPreference] = useState<Appearance | null>(null);
  const [saveError, setSaveError] = useState(false);
  const latestChange = useRef(0);
  const system = useColorScheme();
  const mode = resolveAppearance(preference ?? 'system', system);
  const colors = palettes[mode];

  useEffect(() => {
    let active = true;
    void restoreAppearance().then((saved) => { if (active) setPreference(saved); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.style.colorScheme = mode;
      document.documentElement.style.backgroundColor = colors.background;
    } else {
      void SystemUI.setBackgroundColorAsync(colors.background).catch(() => {});
    }
  }, [mode, colors.background]);

  function setAppearance(value: Appearance) {
    if (value === preference && !saveError) return;
    const change = ++latestChange.current;
    setPreference(value);
    setSaveError(false);
    void saveAppearance(value).catch(() => {
      if (change === latestChange.current) setSaveError(true);
    });
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      {preference === null ? (
        <View style={styles.loading} accessibilityRole="progressbar" accessibilityLabel="Loading appearance">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <ThemeContext.Provider value={{ colors, mode, preference, setAppearance, saveError }}>
          {children}
        </ThemeContext.Provider>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
