import Feather from '@expo/vector-icons/Feather';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../app/store';
import { createThemedStyles } from '../../shared/theme/ThemeProvider';
import { cardShadow, radius, spacing, typography } from '../../shared/theme/tokens';
import { Button, StatusMessage } from '../../shared/ui/controls';
import { FeaturePage } from '../../shared/ui/FeaturePage';
import { endSession, UnsavedTravelPlansError } from '../auth/sessionActions';
import { retryTravelPlanningWrite, selectTravelPlanningUnsaved } from '../travelPlanning/travelPlanningSlice';
import { AppearanceSettings } from './AppearanceSettings';

export function ProfileScreen() {
  const { colors, styles } = useStyles();
  const auth = useAppSelector((state) => state.auth);
  const unsaved = useAppSelector(selectTravelPlanningUnsaved);
  const writeError = useAppSelector((state) => state.travelPlanning.writeError);
  const dispatch = useAppDispatch();
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  if (auth.status !== 'signedIn') return null;
  const { user } = auth;

  async function logout() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError(false);
    try {
      await dispatch(endSession('logout'));
    } catch (failure) {
      setError(!(failure instanceof UnsavedTravelPlansError));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <FeaturePage icon="book" title="Profile" description={`${user.firstName} ${user.lastName}`}>
      <View style={styles.panel}>
        <Text accessibilityRole="header" style={styles.title}>Account details</Text>
        <View style={styles.row}>
          <Feather name="user" color={colors.primary} size={18} aria-hidden />
          <View style={styles.field}>
            <Text style={styles.label}>Username</Text>
            <Text style={styles.value}>{user.username}</Text>
          </View>
        </View>
        <View style={styles.row}>
          <Feather name="mail" color={colors.primary} size={18} aria-hidden />
          <View style={styles.field}>
            <Text style={styles.label}>Email address</Text>
            <Text style={styles.value}>{user.email}</Text>
          </View>
        </View>
      </View>
      <AppearanceSettings />
      {unsaved && (
        writeError ? (
          <>
            <StatusMessage error text="Travel plans could not be saved. Retry saving before signing out or closing GlobeGo." />
            <Button kind="secondary" label="Retry saving travel plans" onPress={() => dispatch(retryTravelPlanningWrite())} />
          </>
        ) : <StatusMessage text="Saving travel plans. Wait for saving to finish before signing out." />
      )}
      {error && <StatusMessage error text="GlobeGo could not clear your secure session. Please try again." />}
      <Button kind="danger" icon="log-out" label={busy ? 'Signing out…' : 'Sign out'} busy={busy} disabled={unsaved} onPress={logout} />
    </FeaturePage>
  );
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  panel: { ...cardShadow, backgroundColor: colors.surface, borderRadius: radius.panel, borderWidth: 1, borderColor: colors.softBorder, padding: spacing.medium, gap: spacing.medium },
  title: { ...typography.section, color: colors.heading },
  row: { flexDirection: 'row', gap: spacing.medium, alignItems: 'flex-start', borderTopWidth: 1, borderTopColor: colors.softBorder, paddingTop: spacing.small },
  field: { flex: 1, minWidth: 0, gap: spacing.tiny },
  label: { ...typography.label, color: colors.heading },
  value: { ...typography.copy, color: colors.text },
}));
