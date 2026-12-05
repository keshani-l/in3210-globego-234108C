import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { createThemedStyles } from '../../shared/theme/ThemeProvider';
import { pageMaxWidth, radius, spacing, typography } from '../../shared/theme/tokens';
import { BrandMark } from '../../shared/ui/BrandMark';
import { Button } from '../../shared/ui/controls';

export function WelcomeScreen({ onContinue }: { onContinue: () => void }) {
  const { styles } = useStyles();
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.panel}>
          <BrandMark />
          <Text accessibilityRole="header" style={styles.title}>Wanderlist</Text>
          <Text style={styles.tagline}>Your bucket list of places, even with no signal.</Text>
          <Text style={styles.description}>Discover countries, save your favourites, and browse downloaded information on the go.</Text>
          <Button label="Back to sign in" icon="arrow-right" onPress={onContinue} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.medium,
  },
  panel: { width: '100%', maxWidth: pageMaxWidth, alignSelf: 'center', backgroundColor: colors.deepTeal, borderRadius: radius.panel, padding: spacing.extraLarge, gap: spacing.medium },
  title: {
    ...typography.title,
    color: colors.heroTitle,
  },
  tagline: {
    ...typography.section,
    color: colors.heroText,
  },
  description: { ...typography.copy, color: colors.heroText, marginBottom: spacing.small },
}));
