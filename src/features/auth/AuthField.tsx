import Feather from '@expo/vector-icons/Feather';
import { useId, useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { createThemedStyles, useAppTheme } from '../../shared/theme/ThemeProvider';
import { radius, spacing, touchTarget, typography } from '../../shared/theme/tokens';
import type { FeatherName } from '../../shared/ui/controls';

type Props = ComponentProps<typeof TextInput> & {
  label: string;
  icon: FeatherName;
  error?: string;
  password?: boolean;
};

export function AuthField({ label, icon, error, password, ...input }: Props) {
  const { colors, styles } = useStyles();
  const { mode } = useAppTheme();
  const errorId = useId();
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.control, focused && styles.focused, error && styles.invalid]}>
        <Feather name={icon} size={18} color={focused && !error ? colors.primary : colors.muted} aria-hidden />
        <TextInput
          {...input}
          accessibilityLabel={label}
          accessibilityHint={error}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          keyboardAppearance={mode}
          selectionColor={colors.primary}
          secureTextEntry={password && !visible}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={styles.input}
        />
        {password && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
            onPress={() => setVisible((previous) => !previous)}
            style={({ pressed }) => [styles.toggle, pressed && styles.togglePressed]}
          >
            <Feather name={visible ? 'eye-off' : 'eye'} size={19} color={colors.primary} aria-hidden />
          </Pressable>
        )}
      </View>
      {error && <Text nativeID={errorId} accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
    </View>
  );
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  field: { gap: spacing.tiny },
  label: { ...typography.label, color: colors.heading },
  control: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: touchTarget + spacing.small,
    gap: spacing.small,
    paddingLeft: spacing.medium,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.input,
  },
  focused: { borderColor: colors.primary, backgroundColor: colors.tint },
  invalid: { borderColor: colors.danger },
  input: { flex: 1, minWidth: 0, minHeight: touchTarget, paddingRight: spacing.small, color: colors.heading, ...typography.copy },
  toggle: { width: touchTarget, minHeight: touchTarget, alignItems: 'center', justifyContent: 'center', borderRadius: radius.control },
  togglePressed: { backgroundColor: colors.tint },
  error: { ...typography.caption, color: colors.danger, fontWeight: '600' },
}));
