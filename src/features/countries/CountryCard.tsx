import Feather from '@expo/vector-icons/Feather';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { createThemedStyles } from '../../shared/theme/ThemeProvider';
import { cardShadow, radius, spacing, touchTarget, typography } from '../../shared/theme/tokens';
import type { CountrySummary } from './countryData';
import { formatCountryNumber } from './countryDiscovery';
import { regionTone } from './countryTones';
import { FlagImage } from './FlagImage';

export function CountryCard({ country, onPress, action }: { country: CountrySummary; onPress: () => void; action?: ReactNode }) {
  const { colors, styles } = useStyles();
  const capital = country.capitals.join(', ') || 'Capital unavailable';

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View ${country.name}. ${capital}. ${country.region ?? 'Region unavailable'}.`}
        onPress={onPress}
        style={({ pressed }) => [styles.country, pressed && styles.pressed]}
      >
        <View style={styles.flagMount}>
          <FlagImage name={country.name} uri={country.flagUrl} style={styles.flag} />
        </View>
        <View style={styles.copy}>
          <Text style={styles.title}>{country.name}</Text>
          <Text style={styles.caption}>{capital}</Text>
          <View style={styles.metadata}>
            <Text style={[styles.region, { backgroundColor: colors[regionTone(country.region)] }]}>{country.region ?? 'Region unavailable'}</Text>
            {country.population !== undefined && <Text style={styles.meta}>{formatCountryNumber(country.population)} people</Text>}
          </View>
        </View>
        <Feather name="chevron-right" size={20} color={colors.primary} aria-hidden />
      </Pressable>
      {action && <View style={styles.action}>{action}</View>}
    </View>
  );
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  card: {
    ...cardShadow,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.softBorder,
    borderWidth: 1,
    borderRadius: radius.panel,
  },
  country: {
    flex: 1, minWidth: 0, minHeight: touchTarget, flexDirection: 'row', alignItems: 'center',
    gap: spacing.small, padding: spacing.small + spacing.tiny, borderRadius: radius.panel,
  },
  action: { paddingHorizontal: spacing.small, borderLeftWidth: 1, borderStyle: 'dashed', borderColor: colors.softBorder },
  pressed: { backgroundColor: colors.tint },
  flagMount: { padding: spacing.tiny, borderWidth: 1, borderColor: colors.softBorder, borderRadius: radius.control, backgroundColor: colors.paper },
  flag: { width: 52, height: 42, borderRadius: spacing.small },
  copy: { flex: 1, minWidth: 0, gap: spacing.tiny },
  title: { ...typography.label, fontSize: 17, fontWeight: '700', color: colors.heading },
  caption: { ...typography.caption, color: colors.text },
  metadata: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: spacing.small, rowGap: spacing.tiny },
  region: { ...typography.caption, color: colors.heading, fontWeight: '600', borderRadius: radius.control, paddingHorizontal: spacing.small, flexShrink: 1 },
  meta: { ...typography.caption, color: colors.muted, flexShrink: 1 },
}));
