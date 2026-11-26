import Feather from '@expo/vector-icons/Feather';
import { StyleSheet, View } from 'react-native';

import { createThemedStyles } from '../theme/ThemeProvider';
import { radius } from '../theme/tokens';

export function BrandMark({ compact = false }: { compact?: boolean }) {
  const { colors, styles } = useStyles();
  return (
    <View style={[styles.mark, compact && styles.compact]} aria-hidden>
      <Feather name="compass" size={compact ? 18 : 28} color={colors.onPrimary} />
    </View>
  );
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  mark: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center', borderRadius: radius.control, backgroundColor: colors.primary },
  compact: { width: 32, height: 32 },
}));
