import Feather from '@expo/vector-icons/Feather';
import { StyleSheet, Text, View } from 'react-native';

import type { ConnectionStatus } from '../../app/connectivity';
import { createThemedStyles } from '../../shared/theme/ThemeProvider';
import { radius, spacing, typography } from '../../shared/theme/tokens';
import { Button, StatusMessage } from '../../shared/ui/controls';

export function OfflineCountryStatus({ status, offlineMessage, updatedAt, refreshing, writeError, writePending, onRetryWrite }: {
  status: ConnectionStatus;
  offlineMessage: string;
  updatedAt?: number;
  refreshing?: boolean;
  writeError?: boolean;
  writePending?: boolean;
  onRetryWrite?: () => void;
}) {
  const { colors, styles } = useStyles();
  if (status !== 'offline' && updatedAt === undefined && !writeError && !(status === 'online' && refreshing)) return null;

  return (
    <View style={styles.status}>
      {status === 'offline' && <StatusMessage
        text={offlineMessage}
        icon="wifi-off"
      />}
      {writeError && (
        <>
          <StatusMessage error text="The latest country information could not be saved for offline use." />
          {onRetryWrite && <Button kind="secondary" label="Retry saving offline data" busy={writePending} onPress={onRetryWrite} />}
        </>
      )}
      {status === 'online' && refreshing && <StatusMessage text="Refreshing country information…" icon="refresh-cw" />}
      {updatedAt !== undefined && (
        <View style={styles.saved}>
          <Feather name="clock" size={14} color={colors.muted} aria-hidden />
          <Text style={styles.timestamp}>Last saved for offline use {new Date(updatedAt).toLocaleString()}</Text>
        </View>
      )}
    </View>
  );
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  status: { gap: spacing.small },
  saved: { flexDirection: 'row', alignItems: 'center', gap: spacing.small, paddingHorizontal: spacing.small, paddingVertical: spacing.tiny, backgroundColor: colors.paper, borderRadius: radius.control },
  timestamp: { ...typography.caption, color: colors.muted, flex: 1 },
}));
