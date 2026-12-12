import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { createThemedStyles } from '../../shared/theme/ThemeProvider';
import { cardShadow, radius, spacing, typography } from '../../shared/theme/tokens';
import { BrandMark } from '../../shared/ui/BrandMark';
import { Button } from '../../shared/ui/controls';

export function WelcomeScreen({ onContinue }: { onContinue: () => void }) {
  const { styles } = useStyles();
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.panel}>
          <View style={styles.hero}>
            <View style={styles.brand}>
              <BrandMark />
              <Text style={styles.name}>GlobeGo</Text>
            </View>
            <Text accessibilityRole="header" style={styles.title}>
              Your world, <Text style={styles.titleAccent}>your journey.</Text>
            </Text>
          </View>
          <View style={styles.collage} aria-hidden>
            <Image source={require('../../../assets/travel-postcards.jpg')} resizeMode="cover" style={styles.collageImage} />
          </View>
          <View style={styles.intro}>
            <Text style={styles.description}>Discover countries, save places you love, and keep your travel notes close, even offline.</Text>
            <Button label="Back to sign in" icon="arrow-right" onPress={onContinue} />
          </View>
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
  panel: { ...cardShadow, width: '100%', maxWidth: 536, alignSelf: 'center', backgroundColor: colors.surface, borderRadius: radius.panel, borderColor: colors.softBorder, borderWidth: 1 },
  hero: { padding: spacing.large, gap: spacing.medium },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.medium },
  name: { ...typography.section, color: colors.primary, flexShrink: 1 },
  title: { ...typography.title, color: colors.heading },
  titleAccent: { color: colors.coralInk, fontStyle: 'italic' },
  collage: { width: '100%', aspectRatio: 1.5, backgroundColor: colors.paper },
  collageImage: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  intro: { padding: spacing.large, gap: spacing.medium },
  description: { ...typography.copy, color: colors.text },
}));
