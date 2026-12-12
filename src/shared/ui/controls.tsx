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
  kind?: 'primary' | 'secondary' | 'quiet' | 'danger';
};

export function Button({ label, onPress, icon, busy = false, disabled = false, kind = 'primary' }: ButtonProps) {
  const { colors, styles } = useStyles();
  const [focused, setFocused] = useState(false);
  const primary = kind === 'primary';
  const foreground = primary ? colors.onPrimary : kind === 'danger' ? colors.danger : colors.primary;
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
        styles.button, styles[kind], pressed && styles.pressed,
        disabled && styles.disabled, focused && styles.focused,
      ]}
    >
      {busy ? <ActivityIndicator color={foreground} /> : icon && <Feather name={icon} size={18} color={foreground} aria-hidden />}
      <Text style={[styles.buttonLabel, { color: foreground }]}>{label}</Text>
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
      style={[styles.notice, { backgroundColor: error ? colors.dangerSurface : icon === 'wifi-off' ? colors.yellow : colors.tint }]}
    >
      <Feather name={icon ?? (error ? 'alert-circle' : 'info')} size={18} color={foreground} aria-hidden />
      <Text style={[styles.noticeText, { color: foreground }]}>{text}</Text>
    </View>
  );
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  button: {
    minHeight: touchTarget,
    minWidth: touchTarget,
    maxWidth: '100%',
    borderRadius: radius.pill,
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
  danger: { backgroundColor: colors.dangerSurface, borderWidth: 1, borderColor: colors.danger },
  buttonLabel: { ...typography.label, flexShrink: 1, textAlign: 'center' },
  pressed: { opacity: 0.78 },
  disabled: { opacity: 0.5 },
  focused: { outlineColor: colors.primary, outlineWidth: 2, outlineStyle: 'solid', outlineOffset: 2 },
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.small, paddingVertical: spacing.small, paddingHorizontal: spacing.medium, borderRadius: radius.control },
  noticeText: { ...typography.caption, flex: 1 },
}));
