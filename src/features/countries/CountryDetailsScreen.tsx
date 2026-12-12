import Feather from '@expo/vector-icons/Feather';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, type PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { HomeRoutes } from '../../app/navigation/routes';
import { useAppDispatch, useAppSelector } from '../../app/store';
import { createThemedStyles } from '../../shared/theme/ThemeProvider';
import { cardShadow, pageMaxWidth, radius, spacing, typography } from '../../shared/theme/tokens';
import { Button, StatusMessage, type FeatherName } from '../../shared/ui/controls';
import { FavouriteStorageNotice } from '../favourites/FavouriteStorageNotice';
import { TravelPlanningPanel } from '../travelPlanning/TravelPlanningPanel';
import { captureFavouriteDetails, toggleFavourite, type FavouriteCountry } from '../favourites/favouritesSlice';
import { formatCountryNumber } from './countryDiscovery';
import { CountryLoading, CountryMessage } from './CountryState';
import { regionTone } from './countryTones';
import { FlagImage } from './FlagImage';
import { OfflineCountryStatus } from './OfflineCountryStatus';
import { useOfflineCountryDetails } from './useOfflineCountries';

function CountryInfoCard({ title, icon, children }: PropsWithChildren<{ title: string; icon: FeatherName }>) {
  const { colors, styles } = useStyles();
  return (
    <View style={styles.card}>
      <View style={styles.cardTitle}>
        <View style={styles.sectionIcon} aria-hidden>
          <Feather name={icon} size={18} color={colors.primary} />
        </View>
        <Text accessibilityRole="header" style={styles.section}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value?: string }) {
  const { styles } = useStyles();
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value || 'Unavailable'}</Text>
    </View>
  );
}

export function CountryDetailsScreen({ route, navigation }: NativeStackScreenProps<HomeRoutes, 'CountryDetails'>) {
  const { styles } = useStyles();
  const { countryId } = route.params;
  const { country: snapshot, fullDetails, hasFullDetails, saved, updatedAt, cacheWriteError, cacheWritePending, retryCacheWrite, status, pauseRequests, ready, isFetching, isError, notFound, refresh } =
    useOfflineCountryDetails(countryId);
  const dispatch = useAppDispatch();
  const favouritesStatus = useAppSelector((state) => state.favourites.status);

  useEffect(() => {
    if (fullDetails && saved && saved.languages === undefined) dispatch(captureFavouriteDetails(fullDetails));
  }, [fullDetails, dispatch, saved]);

  return (
    <SafeAreaView edges={['left', 'right']} style={styles.screen}>
      <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={styles.content}>
        <FavouriteStorageNotice />
        <OfflineCountryStatus status={status} offlineMessage={hasFullDetails ? 'Offline · Showing saved details.' : snapshot ? 'Offline · Showing the country summary.' : 'Offline · Connect to download these details.'} updatedAt={updatedAt} refreshing={snapshot !== undefined && isFetching} writeError={cacheWriteError} writePending={cacheWritePending} onRetryWrite={retryCacheWrite} />
        {(isError || notFound) && snapshot && (
          <StatusMessage text="Couldn’t refresh country details. Showing saved information." error />
        )}
        {snapshot ? (
          <>
            <DetailsContent country={snapshot} onOpenNeighbour={(code) => navigation.push('CountryDetails', { countryId: code })}>
              {!hasFullDetails && <StatusMessage text="Only a country summary is available. Missing details are marked as unavailable." />}
              <Button
                label={favouritesStatus === 'loading' ? 'Restoring favourites…' : saved ? 'Remove from Favourites' : 'Add to Favourites'}
                kind={saved ? 'secondary' : 'primary'}
                icon="heart"
                busy={favouritesStatus === 'loading'}
                disabled={favouritesStatus === 'loadError'}
                onPress={() => dispatch(toggleFavourite(snapshot))}
              />
              {(isError || notFound) && refresh && <Button kind="secondary" label="Retry" onPress={refresh} />}
            </DetailsContent>
            <TravelPlanningPanel code={countryId} />
          </>
        ) : notFound ? (
          <CountryMessage icon="map-pin" title="Country not found" description="Go back to Home to choose another country." />
        ) : !ready ? (
          <CountryLoading label="Checking for saved country details…" />
        ) : pauseRequests ? (
          <CountryMessage icon="wifi-off" title="Country details aren’t saved yet" description="Reconnect to download details for this country." />
        ) : isError ? (
          <CountryMessage error icon="alert-circle" title="Country details couldn’t load" description="Try downloading the country details again." action={refresh && { label: 'Retry', onPress: refresh }} />
        ) : (
          <CountryLoading label="Loading country details…" />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function DetailsContent({ country, onOpenNeighbour, children }: PropsWithChildren<{ country: FavouriteCountry; onOpenNeighbour: (code: string) => void }>) {
  const { colors, styles } = useStyles();
  return (
    <>
      <View style={[styles.hero, { backgroundColor: colors[regionTone(country.region)] }]}>
        <View style={styles.flagMount}>
          <FlagImage name={country.name} uri={country.flagUrl} style={styles.flag} />
        </View>
        <View style={styles.heroCopy}>
          <Text accessibilityRole="header" style={styles.title}>{country.name}</Text>
          {country.officialName && country.officialName !== country.name && <Text style={styles.official}>{country.officialName}</Text>}
        </View>
      </View>
      <View style={styles.actions}>{children}</View>
      <CountryInfoCard title="Country Overview" icon="globe">
        <InfoRow label="Country code" value={country.id} />
        <InfoRow label={country.capitals.length > 1 ? 'Capital cities' : 'Capital city'} value={country.capitals.join(', ')} />
        <InfoRow label="Independent" value={country.independent === undefined ? undefined : country.independent ? 'Yes' : 'No'} />
      </CountryInfoCard>
      <CountryInfoCard title="Geography and Population" icon="bar-chart-2">
        <InfoRow label="Region" value={country.region} />
        <InfoRow label="Subregion" value={country.subregion} />
        <InfoRow label="Population" value={formatCountryNumber(country.population)} />
        <InfoRow label="Area" value={country.area === undefined ? undefined : `${formatCountryNumber(country.area)} km²`} />
      </CountryInfoCard>
      <CountryInfoCard title="Travel Essentials" icon="briefcase">
        <InfoRow label="Languages" value={country.languages?.join(', ')} />
        <InfoRow label="Currencies" value={country.currencies?.map(({ code, name, symbol }) =>
          [name, code, symbol ? `(${symbol})` : undefined].filter(Boolean).join(' '),
        ).join(', ')} />
        <InfoRow label="Time zones" value={country.timeZones?.join(', ')} />
        <InfoRow label="International calling codes" value={country.callingCodes?.join(', ')} />
        <InfoRow label="Driving side" value={country.drivingSide ? `${country.drivingSide[0].toUpperCase()}${country.drivingSide.slice(1)}` : undefined} />
      </CountryInfoCard>
      {country.borders && country.borders.length > 0 ? (
        <CountryInfoCard title="Neighbouring countries" icon="map">
          <View style={styles.neighbours}>
            {country.borders.map((code) => (
              <Button key={code} kind="secondary" icon="arrow-right" label={code} onPress={() => onOpenNeighbour(code)} />
            ))}
          </View>
        </CountryInfoCard>
      ) : null}
    </>
  );
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { width: '100%', maxWidth: pageMaxWidth, alignSelf: 'center', padding: spacing.medium, gap: spacing.medium },
  hero: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', borderWidth: 1, borderColor: colors.softBorder, borderRadius: radius.panel, padding: spacing.medium, gap: spacing.medium },
  flagMount: { backgroundColor: colors.surface, padding: spacing.tiny, borderRadius: radius.control, borderWidth: 1, borderColor: colors.softBorder, transform: [{ rotate: '-3deg' }] },
  flag: { width: 88, height: 64, borderRadius: spacing.small },
  heroCopy: { gap: spacing.tiny, flexBasis: 144, flexGrow: 1, flexShrink: 1, minWidth: 0 },
  actions: { gap: spacing.small },
  title: { ...typography.heading, color: colors.heading },
  official: { ...typography.copy, color: colors.text },
  card: {
    ...cardShadow,
    backgroundColor: colors.surface,
    borderColor: colors.softBorder,
    borderWidth: 1,
    borderRadius: radius.panel,
    gap: spacing.small,
    padding: spacing.medium,
  },
  cardTitle: { flexDirection: 'row', alignItems: 'center', gap: spacing.small },
  sectionIcon: { width: 32, height: 32, borderRadius: radius.control, backgroundColor: colors.yellow, alignItems: 'center', justifyContent: 'center' },
  section: { ...typography.section, color: colors.heading, flex: 1 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: spacing.medium, rowGap: spacing.tiny, borderTopColor: colors.softBorder, borderTopWidth: 1, paddingTop: spacing.small },
  neighbours: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.small },
  label: { ...typography.label, color: colors.heading, flexBasis: '36%', flexGrow: 1, minWidth: 112 },
  value: { ...typography.copy, color: colors.text, flexBasis: '52%', flexGrow: 1, minWidth: 112 },
}));
