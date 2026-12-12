import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { createThemedStyles } from '../../shared/theme/ThemeProvider';
import { radius, spacing, touchTarget, typography } from '../../shared/theme/tokens';
import { regions, type RegionFilter } from './countryDiscovery';
import { regionTone } from './countryTones';

export function CountrySearchBar({ search, onChange }: { search: string; onChange: (value: string) => void }) {
  const { colors, styles } = useStyles();
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.search, focused && styles.focused]}>
      <Feather name="search" size={20} color={colors.primary} aria-hidden />
      <TextInput
        accessibilityLabel="Search by country or capital"
        placeholder="Search by country or capital"
        placeholderTextColor={colors.muted}
        value={search}
        onChangeText={onChange}
        autoCorrect={false}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        selectionColor={colors.primary}
        returnKeyType="search"
        style={styles.input}
      />
      {search !== '' && (
        <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => onChange('')} style={styles.clear}>
          <Feather name="x" size={20} color={colors.primary} aria-hidden />
        </Pressable>
      )}
    </View>
  );
}

export function CountryRegionFilter({ region, onChange }: { region: RegionFilter; onChange: (value: RegionFilter) => void }) {
  const { colors, styles } = useStyles();
  return (
    <View style={styles.chips}>
      {regions.map((value) => {
        const selected = value === region;
        const selectionProps = Platform.OS === 'web'
          ? { 'aria-pressed': selected }
          : { accessibilityState: { selected } };
        return (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityLabel={`Filter by ${value}`}
            {...selectionProps}
            onPress={() => onChange(value)}
            style={({ pressed }) => [styles.chip, { backgroundColor: colors[regionTone(value)] }, selected && styles.selected, pressed && styles.pressed]}
          >
            <Text style={[styles.chipText, selected && styles.selectedText]}>{value}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  search: {
    minHeight: touchTarget + spacing.small,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.small,
    paddingLeft: spacing.medium,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  focused: { borderColor: colors.primary, backgroundColor: colors.input },
  input: { ...typography.copy, flex: 1, minWidth: 0, minHeight: touchTarget, color: colors.heading, paddingRight: spacing.small },
  clear: { width: touchTarget, minHeight: touchTarget, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.small },
  chip: {
    minHeight: touchTarget,
    minWidth: touchTarget,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.softBorder,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.small + spacing.tiny,
    paddingVertical: spacing.small,
    maxWidth: '100%',
  },
  pressed: { opacity: 0.78 },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { ...typography.label, color: colors.heading, textAlign: 'center', flexShrink: 1 },
  selectedText: { color: colors.onPrimary },
}));
