import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { createThemedStyles } from '../theme/ThemeProvider';
import { pageMaxWidth, radius, spacing, typography } from '../theme/tokens';
import { TravelStamp } from './TravelStamp';
import type { FeatherName } from './controls';

type Props = PropsWithChildren<{ icon: FeatherName; title: string; description: string; belowHeader?: boolean }>;

export function FeaturePage({ icon, title, description, belowHeader, children }: Props) {
  const { styles } = useStyles();
  return (
    <SafeAreaView edges={belowHeader ? ['left', 'right'] : ['top', 'left', 'right']} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.content}>
          <View style={styles.panel}>
            <TravelStamp icon={icon} tone="lavender" />
            <View style={styles.headerCopy}>
              <Text accessibilityRole="header" style={styles.heading}>{title}</Text>
              <Text style={styles.description}>{description}</Text>
            </View>
          </View>
          {children}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.medium },
  content: { width: '100%', maxWidth: pageMaxWidth, alignSelf: 'center', gap: spacing.medium },
  panel: { flexDirection: 'row', alignItems: 'center', padding: spacing.medium, gap: spacing.medium, borderRadius: radius.panel, backgroundColor: colors.tint, borderWidth: 1, borderColor: colors.softBorder },
  headerCopy: { flex: 1, minWidth: 0, gap: spacing.tiny },
  heading: { ...typography.heading, color: colors.heading },
  description: { ...typography.copy, color: colors.text },
}));
