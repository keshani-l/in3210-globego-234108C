import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { appearances, type Appearance } from '../../shared/theme/appearance';
import { createThemedStyles, useAppTheme } from '../../shared/theme/ThemeProvider';
import { radius, spacing, touchTarget, typography } from '../../shared/theme/tokens';
import { Button, StatusMessage } from '../../shared/ui/controls';

const options = {
  light: { label: 'Light', icon: 'sun' },
  dark: { label: 'Dark', icon: 'moon' },
  system: { label: 'System', icon: 'smartphone' },
} as const;

export function AppearanceSettings() {
  const { colors, styles } = useStyles();
  const { preference, setAppearance, saveError } = useAppTheme();
  const [focused, setFocused] = useState<Appearance>();

  return (
    <View style={styles.panel}>
      <Text accessibilityRole="header" style={styles.title}>Appearance</Text>
      <Text style={styles.description}>System follows your device settings.</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel="Appearance" style={styles.options}>
        {appearances.map((value) => {
          const { label, icon } = options[value];
          const checked = preference === value;
          return (
            <Pressable
              key={value}
              accessibilityRole="radio"
              accessibilityLabel={label}
              accessibilityState={{ checked }}
              onFocus={() => setFocused(value)}
              onBlur={() => setFocused(undefined)}
              onPress={() => setAppearance(value)}
              style={({ pressed }) => [styles.option, checked && styles.checked, pressed && styles.pressed, focused === value && styles.focused]}
            >
              <Feather name={icon} size={18} color={colors.primary} aria-hidden />
              <Text style={styles.label}>{label}</Text>
              {checked && <Feather name="check" size={16} color={colors.primary} aria-hidden />}
            </Pressable>
          );
        })}
      </View>
      {saveError && <>
        <StatusMessage error text="Your new appearance couldn’t be saved on this device." />
        <Button label="Retry saving appearance" kind="secondary" onPress={() => setAppearance(preference)} />
      </>}
    </View>
  );
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  panel: { backgroundColor: colors.surface, borderRadius: radius.panel, borderWidth: 1, borderColor: colors.softBorder, padding: spacing.large, gap: spacing.small },
  title: { ...typography.section, color: colors.heading },
  description: { ...typography.caption, color: colors.muted },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.small, paddingTop: spacing.small },
  option: {
    minHeight: touchTarget, minWidth: touchTarget, flexDirection: 'row', alignItems: 'center',
    gap: spacing.small, paddingHorizontal: spacing.medium, borderRadius: radius.control,
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface,
  },
  checked: { backgroundColor: colors.tint, borderColor: colors.primary },
  pressed: { opacity: 0.8 },
  focused: { outlineColor: colors.primary, outlineWidth: 2, outlineStyle: 'solid', outlineOffset: 2 },
  label: { ...typography.label, color: colors.heading },
}));
