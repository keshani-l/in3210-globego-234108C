import Feather from '@expo/vector-icons/Feather';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { createThemedStyles } from '../../shared/theme/ThemeProvider';
import { cardShadow, radius, spacing, typography } from '../../shared/theme/tokens';
import { Button, type FeatherName } from '../../shared/ui/controls';

export function CountryLoading({ label }: { label: string }) {
  const { colors, styles } = useStyles();
  return (
    <View accessibilityRole="progressbar" accessibilityLabel={label} style={styles.panel}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.description}>{label}</Text>
    </View>
  );
}

type MessageProps = {
  title: string;
  description: string;
  icon: FeatherName;
  action?: { label: string; onPress: () => void };
  error?: boolean;
};

export function CountryMessage({ title, description, icon, action, error }: MessageProps) {
  const { colors, styles } = useStyles();
  return (
    <View style={styles.panel}>
      <View aria-hidden style={[styles.icon, error && styles.errorIcon]}>
        <Feather name={icon} size={24} color={error ? colors.danger : colors.heading} />
      </View>
      <Text accessibilityRole={error ? 'alert' : 'header'} style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      {action && <Button kind="secondary" label={action.label} onPress={action.onPress} />}
    </View>
  );
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  panel: {
    ...cardShadow,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.softBorder,
    borderWidth: 1,
    borderRadius: radius.panel,
    gap: spacing.medium,
    padding: spacing.large,
  },
  icon: { width: 48, height: 48, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.yellow, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.border },
  errorIcon: { backgroundColor: colors.dangerSurface },
  title: { ...typography.section, color: colors.heading, textAlign: 'center' },
  description: { ...typography.copy, color: colors.text, textAlign: 'center', maxWidth: 360 },
}));
