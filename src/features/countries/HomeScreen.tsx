import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { HomeRoutes } from '../../app/navigation/routes';
import { useAppSelector } from '../../app/store';
import { createThemedStyles } from '../../shared/theme/ThemeProvider';
import { pageMaxWidth, radius, spacing, typography } from '../../shared/theme/tokens';
import { TravelStamp } from '../../shared/ui/TravelStamp';
import { BrandMark } from '../../shared/ui/BrandMark';
import { Button, StatusMessage } from '../../shared/ui/controls';
import { FavouriteHeart } from '../favourites/FavouriteHeart';
import { FavouriteStorageNotice } from '../favourites/FavouriteStorageNotice';
import { CountryCard } from './CountryCard';
import { CountryRegionFilter, CountrySearchBar } from './CountryFilters';
import { CountryLoading, CountryMessage } from './CountryState';
import { filterCountries, type RegionFilter } from './countryDiscovery';
import { OfflineCountryStatus } from './OfflineCountryStatus';
import { useOfflineCountryList } from './useOfflineCountries';

export function HomeScreen({ navigation }: NativeStackScreenProps<HomeRoutes, 'Home'>) {
  const { styles } = useStyles();
  const auth = useAppSelector((state) => state.auth);
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState<RegionFilter>('All');
  const { data, updatedAt, cacheWriteError, cacheWritePending, retryCacheWrite, status, pauseRequests, ready, isFetching, isError, refresh } = useOfflineCountryList();
  const countries = useMemo(() => filterCountries(data ?? [], search, region), [data, search, region]);

  if (auth.status !== 'signedIn') return null;

  const clearFilters = () => {
    setSearch('');
    setRegion('All');
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        data={countries}
        keyExtractor={(country) => country.id}
        renderItem={({ item }) => (
          <CountryCard
            country={item}
            action={<FavouriteHeart country={item} />}
            onPress={() => navigation.navigate('CountryDetails', { countryId: item.id })}
          />
        )}
        ItemSeparatorComponent={CountryGap}
        initialNumToRender={10}
        refreshing={data !== undefined && isFetching}
        onRefresh={refresh}
        ListHeaderComponent={(
          <View style={styles.header}>
            <View style={styles.hero}>
              <View style={styles.brand}>
                <BrandMark compact />
                <Text style={styles.brandName}>GlobeGo</Text>
                <Text style={styles.greeting}>Hello, {auth.user.firstName}</Text>
              </View>
              <View style={styles.headline}>
                <Text accessibilityRole="header" style={styles.title}>Where to next?</Text>
                <TravelStamp icon="navigation" tone="coral" />
              </View>
              <Text style={styles.heroCopy}>Find a destination by country, capital, or region.</Text>
            </View>
            <CountrySearchBar search={search} onChange={setSearch} />
            <CountryRegionFilter region={region} onChange={setRegion} />
            <OfflineCountryStatus status={status} offlineMessage={data ? 'Offline · Browsing saved countries.' : 'Offline · Connect to download the country list.'} updatedAt={updatedAt} refreshing={data !== undefined && isFetching} writeError={cacheWriteError} writePending={cacheWritePending} onRetryWrite={retryCacheWrite} />
            <FavouriteStorageNotice />
            {data !== undefined && (
              <>
                <View style={styles.results}>
                  <Text accessibilityLiveRegion="polite" style={styles.count}>
                    {countries.length} {countries.length === 1 ? 'country' : 'countries'}
                  </Text>
                  {refresh && <Button
                    kind="secondary"
                    label={isFetching ? 'Refreshing…' : 'Refresh'}
                    icon="refresh-cw"
                    busy={isFetching}
                    onPress={refresh}
                  />}
                </View>
                {isError && <StatusMessage error text="Refresh failed. Showing the last countries loaded. Try refreshing again." />}
              </>
            )}
          </View>
        )}
        ListEmptyComponent={
          data !== undefined
            ? <CountryMessage icon="search" title="No matching countries" description="Try another country name, capital, or region." action={{ label: 'Clear filters', onPress: clearFilters }} />
            : !ready
              ? <CountryLoading label="Checking for saved countries…" />
              : pauseRequests
                ? <CountryMessage icon="wifi-off" title="No saved countries yet" description="Connect to the internet once to download countries for offline browsing." />
                : isError && !isFetching
                  ? <CountryMessage error icon="alert-circle" title="Countries couldn’t load" description="Try downloading the country list again." action={refresh && { label: 'Retry', onPress: refresh }} />
                  : <CountryLoading label="Loading countries…" />
        }
      />
    </SafeAreaView>
  );
}

function CountryGap() {
  const { styles } = useStyles();
  return <View style={styles.gap} />;
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { flex: 1 },
  content: { width: '100%', maxWidth: pageMaxWidth, alignSelf: 'center', padding: spacing.medium },
  header: { gap: spacing.medium, paddingBottom: spacing.medium },
  hero: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.softBorder, borderRadius: radius.panel, padding: spacing.medium, gap: spacing.small },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.small, flexWrap: 'wrap' },
  brandName: { ...typography.label, color: colors.primary, flexShrink: 1 },
  greeting: { ...typography.caption, color: colors.text, marginLeft: 'auto', flexShrink: 1 },
  headline: { flexDirection: 'row', alignItems: 'center', gap: spacing.medium },
  title: { ...typography.heading, color: colors.heading, flex: 1, minWidth: 0 },
  heroCopy: { ...typography.caption, color: colors.text, maxWidth: 420 },
  results: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.small },
  count: { ...typography.label, color: colors.heading },
  gap: { height: spacing.small },
}));
