import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { createThemedStyles } from '../../shared/theme/ThemeProvider';
import { cardShadow, radius, spacing, typography } from '../../shared/theme/tokens';
import { BrandMark } from '../../shared/ui/BrandMark';

type Props = PropsWithChildren<{ title: string; description: string }>;

export function AuthLayout({ title, description, children }: Props) {
  const { styles } = useStyles();
  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
          <View style={styles.content}>
            <View style={styles.brand}>
              <BrandMark />
              <View style={styles.brandCopy}>
                <Text style={styles.name}>Wanderlist</Text>
                <Text style={styles.tagline}>Your bucket list of places, even with no signal.</Text>
              </View>
            </View>
            <View style={styles.panel}>
              <View style={styles.intro}>
                <Text accessibilityRole="header" style={styles.heading}>{title}</Text>
                <Text style={styles.description}>{description}</Text>
              </View>
              {children}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: spacing.medium },
  content: { width: '100%', maxWidth: 500, alignSelf: 'center', gap: spacing.large },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.medium, paddingHorizontal: spacing.small },
  brandCopy: { flex: 1 },
  name: { ...typography.section, color: colors.heading },
  tagline: { ...typography.caption, color: colors.text },
  panel: { ...cardShadow, backgroundColor: colors.surface, borderRadius: radius.panel, borderWidth: 1, borderColor: colors.softBorder, padding: spacing.large, gap: spacing.medium },
  intro: { gap: spacing.tiny },
  heading: { ...typography.heading, color: colors.heading },
  description: { ...typography.copy, color: colors.text },
}));
