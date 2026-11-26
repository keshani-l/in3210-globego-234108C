import Feather from '@expo/vector-icons/Feather';
import { useState, type ComponentProps } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { createThemedStyles } from '../theme/ThemeProvider';
import { radius, spacing, touchTarget, typography } from '../theme/tokens';

export type FeatherName = ComponentProps<typeof Feather>['name'];

type ButtonProps = {
  label: string;
  onPress: () => void;
  icon?: FeatherName;
  busy?: boolean;
  disabled?: boolean;
  kind?: 'primary' | 'secondary' | 'quiet';
};

export function Button({ label, onPress, icon, busy = false, disabled = false, kind = 'primary' }: ButtonProps) {
  const { colors, styles } = useStyles();
  const [focused, setFocused] = useState(false);
  const primary = kind === 'primary';
  const foreground = primary ? colors.onPrimary : colors.primary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ busy, disabled: busy || disabled }}
      disabled={busy || disabled}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        styles.button, kind === 'quiet' ? styles.quiet : primary ? styles.primary : styles.secondary, pressed && styles.pressed,
        disabled && styles.disabled, focused && styles.focused,
      ]}
    >
      {busy ? <ActivityIndicator color={foreground} /> : icon && <Feather name={icon} size={18} color={foreground} aria-hidden />}
      <Text style={[typography.label, { color: foreground }]}>{label}</Text>
    </Pressable>
  );
}

export function StatusMessage({ text, error = false, icon }: { text: string; error?: boolean; icon?: FeatherName }) {
  const { colors, styles } = useStyles();
  const foreground = error ? colors.danger : colors.heading;
  return (
    <View
      accessibilityRole={error ? 'alert' : undefined}
      accessibilityLiveRegion={error ? 'assertive' : 'polite'}
      style={[styles.notice, { backgroundColor: error ? colors.dangerSurface : colors.tint }]}
    >
      <Feather name={icon ?? (error ? 'alert-circle' : 'info')} size={18} color={foreground} aria-hidden />
      <Text style={[styles.noticeText, { color: foreground }]}>{text}</Text>
    </View>
  );
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  button: {
    minHeight: touchTarget,
    borderRadius: radius.control,
    paddingHorizontal: spacing.medium,
    paddingVertical: spacing.small,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.small,
  },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 },
  quiet: { backgroundColor: colors.tint },
  pressed: { opacity: 0.78 },
  disabled: { opacity: 0.5 },
  focused: { outlineColor: colors.primary, outlineWidth: 2, outlineStyle: 'solid', outlineOffset: 2 },
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.small, padding: spacing.medium, borderRadius: radius.control },
  noticeText: { ...typography.caption, flex: 1 },
}));
