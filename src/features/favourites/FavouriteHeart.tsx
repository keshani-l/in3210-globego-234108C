import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../app/store';
import { createThemedStyles } from '../../shared/theme/ThemeProvider';
import { radius, touchTarget } from '../../shared/theme/tokens';
import { selectIsFavourite, toggleFavourite, type FavouriteCountry } from './favouritesSlice';

export function FavouriteHeart({ country }: { country: FavouriteCountry }) {
  const { colors, styles } = useStyles();
  const dispatch = useAppDispatch();
  const saved = useAppSelector((state) => selectIsFavourite(state, country.id));
  const ready = useAppSelector((state) => state.favourites.status === 'ready');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${saved ? 'Remove' : 'Add'} ${country.name} ${saved ? 'from' : 'to'} favourites`}
      accessibilityState={{ selected: saved, disabled: !ready }}
      disabled={!ready}
      onPress={() => dispatch(toggleFavourite(country))}
      style={({ pressed }) => [styles.heart, saved && styles.saved, pressed && styles.pressed, !ready && styles.disabled]}
    >
      <Feather name="heart" size={20} color={saved ? colors.danger : colors.primary} aria-hidden />
    </Pressable>
  );
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  heart: {
    minWidth: touchTarget,
    minHeight: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderColor: colors.softBorder,
    borderWidth: 1,
    backgroundColor: colors.tint,
  },
  saved: { backgroundColor: colors.dangerSurface, borderColor: colors.danger },
  pressed: { opacity: 0.72 },
  disabled: { opacity: 0.45 },
}));
