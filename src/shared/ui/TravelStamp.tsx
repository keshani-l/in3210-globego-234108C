import Feather from '@expo/vector-icons/Feather';
import { StyleSheet, View } from 'react-native';

import { createThemedStyles } from '../theme/ThemeProvider';
import { radius, type ScrapbookTone } from '../theme/tokens';
import type { FeatherName } from './controls';

export function TravelStamp({ icon, tone = 'coral' }: { icon: FeatherName; tone?: ScrapbookTone }) {
  const { colors, styles } = useStyles();
  return (
    <View aria-hidden pointerEvents="none" style={[styles.stamp, { backgroundColor: colors[tone] }]}>
      <Feather name={icon} size={21} color={colors.heading} />
    </View>
  );
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  stamp: {
    width: 44, height: 44, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderStyle: 'dashed', borderColor: colors.border, borderRadius: radius.pill,
    transform: [{ rotate: '-9deg' }], flexShrink: 0,
  },
}));
