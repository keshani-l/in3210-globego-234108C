import Feather from '@expo/vector-icons/Feather';
import { useEffect, useState } from 'react';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { AppTabs } from '../../app/navigation/routes';
import { useAppDispatch, useAppSelector } from '../../app/store';
import { createThemedStyles } from '../../shared/theme/ThemeProvider';
import { cardShadow, pageMaxWidth, radius, spacing, typography, type ScrapbookTone } from '../../shared/theme/tokens';
import { TravelStamp } from '../../shared/ui/TravelStamp';
import { Button, type FeatherName } from '../../shared/ui/controls';
import { CountryCard } from '../countries/CountryCard';
import { restoreCountryDetails } from '../countries/countryCacheSlice';
import { CountryLoading, CountryMessage } from '../countries/CountryState';
import { OfflineCountryStatus } from '../countries/OfflineCountryStatus';
import { FavouriteHeart } from './FavouriteHeart';
import { FavouriteStorageNotice } from './FavouriteStorageNotice';
import { selectFavouriteCount, selectSavedCountries } from './favouritesSlice';
import { retryTravelPlanningRestore, selectTravelPlanning } from '../travelPlanning/travelPlanningSlice';

export function FavouritesScreen({ navigation }: BottomTabScreenProps<AppTabs, 'Favourites'>) {
  const { styles } = useStyles();
  const dispatch = useAppDispatch();
  const [showVisited, setShowVisited] = useState(false);
  const countries = useAppSelector(selectSavedCountries);
  const { list, details } = useAppSelector((state) => state.countryCache);
  const count = useAppSelector(selectFavouriteCount);
  const planning = useAppSelector(selectTravelPlanning);
  const regions = new Set(countries.map((country) => country.region).filter(Boolean)).size;
  const status = useAppSelector((state) => state.favourites.status);
  const connection = useAppSelector((state) => state.connectivity.status);

  useEffect(() => {
    if (!showVisited || planning.status !== 'ready') return;
    for (const id of planning.visited) {
      if (!details[id] && !list.entry?.data.some((country) => country.id === id) && !countries.some((country) => country.id === id)) {
        void dispatch(restoreCountryDetails(id));
      }
    }
  }, [countries, details, dispatch, list.entry, planning.status, planning.visited, showVisited]);

  const visibleCountries = showVisited ? planning.visited.map((id) =>
    list.entry?.data.find((country) => country.id === id) ??
    details[id]?.entry?.data ?? countries.find((country) => country.id === id) ??
    { id, name: id, capitals: [] },
  ).sort((first, second) => first.name.localeCompare(second.name)) : countries;

  const explore = () => navigation.navigate('Explore', { screen: 'Home' });

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <FlatList
        style={styles.screen}
        contentContainerStyle={styles.content}
        data={visibleCountries}
        keyExtractor={(country) => country.id}
        ItemSeparatorComponent={WishlistGap}
        renderItem={({ item }) => (
          <CountryCard
            country={item}
            action={<FavouriteHeart country={item} />}
            onPress={() => navigation.navigate('Explore', {
              screen: 'CountryDetails', params: { countryId: item.id }, initial: false,
            })}
          />
        )}
        ListHeaderComponent={(
          <View style={styles.header}>
            <View style={styles.hero}>
              <View style={styles.heroCopy}>
                <Text accessibilityRole="header" style={styles.title}>{showVisited ? 'Visited countries' : 'My Travel Wishlist'}</Text>
                <Text style={styles.subtitle}>{showVisited ? 'Your places and travel notes.' : 'Places to dream about and trips to remember.'}</Text>
              </View>
              <TravelStamp icon={showVisited ? 'check-circle' : 'heart'} tone={showVisited ? 'tint' : 'pink'} />
            </View>
            {showVisited && <Button label="Back to wishlist" icon="arrow-left" kind="secondary" onPress={() => setShowVisited(false)} />}
            <OfflineCountryStatus status={connection} offlineMessage={showVisited ? 'Offline · Your visited list is on this device.' : 'Offline · Your favourites are on this device.'} />
            <FavouriteStorageNotice />
            {!showVisited && status === 'ready' && (
              <View style={styles.stats}>
                <TravelStat icon="heart" tone="pink" label="Saved countries" value={count} />
                <TravelStat icon="check-circle" tone="tint" label="Visited countries" value={planning.status === 'ready' ? planning.visited.length : '\u2026'} onPress={() => setShowVisited(true)} />
                <TravelStat icon="globe" tone="yellow" label="Saved regions" value={regions} />
              </View>
            )}
          </View>
        )}
        ListEmptyComponent={showVisited ? (
          planning.status === 'loadError' ? (
            <CountryMessage error icon="alert-circle" title="Visited countries couldn?t load" description="Try restoring your travel plans again." action={{ label: 'Retry', onPress: () => dispatch(retryTravelPlanningRestore()) }} />
          ) : planning.status === 'ready' ? (
            <CountryMessage icon="check-circle" title="No visited countries yet" description="Open a country and mark it as visited to add it here." action={{ label: 'Explore Countries', onPress: explore }} />
          ) : <CountryLoading label="Restoring visited countries?" />
        ) : status === 'loading' ? (
          <CountryLoading label="Restoring favourites…" />
        ) : status === 'ready' ? (
          <CountryMessage
            icon="heart"
            title="No favourites yet"
            description="Tap the heart on a country to keep it here for your next trip."
            action={{ label: 'Explore Countries', onPress: explore }}
          />
        ) : undefined}
      />
    </SafeAreaView>
  );
}

function TravelStat({ icon, label, value, tone, onPress }: { icon: FeatherName; label: string; value: number | string; tone: ScrapbookTone; onPress?: () => void }) {
  const { colors, styles } = useStyles();
  const style = [styles.stat, { backgroundColor: colors[tone] }];
  const content = (
    <>
      <View style={styles.statIcons}>
        <Feather name={icon} size={16} color={colors.heading} aria-hidden />
        {onPress && <Feather name="chevron-right" size={16} color={colors.primary} aria-hidden />}
      </View>
      <Text style={styles.count} accessibilityLiveRegion="polite">{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </>
  );
  return onPress ? (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityHint="Opens your visited country list" onPress={onPress} style={({ pressed }) => [style, pressed && styles.pressed]}>
      {content}
    </Pressable>
  ) : <View style={style}>{content}</View>;
}

function WishlistGap() {
  const { styles } = useStyles();
  return <View style={styles.gap} />;
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { width: '100%', maxWidth: pageMaxWidth, alignSelf: 'center', padding: spacing.medium },
  header: { gap: spacing.medium, paddingBottom: spacing.medium },
  hero: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.softBorder, borderRadius: radius.panel, padding: spacing.medium, gap: spacing.small },
  heroCopy: { flex: 1, minWidth: 0, gap: spacing.tiny },
  title: { ...typography.heading, color: colors.heading },
  subtitle: { ...typography.caption, color: colors.text },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.small },
  stat: { ...cardShadow, flexGrow: 1, flexBasis: 88, padding: spacing.small + spacing.tiny, gap: spacing.tiny, borderWidth: 1, borderColor: colors.softBorder, borderRadius: radius.control },
  statIcons: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pressed: { opacity: 0.75 },
  count: { ...typography.section, color: colors.heading },
  statLabel: { ...typography.caption, color: colors.text },
  gap: { height: spacing.small },
}));
