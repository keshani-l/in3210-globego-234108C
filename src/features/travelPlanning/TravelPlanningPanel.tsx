import Feather from '@expo/vector-icons/Feather';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../app/store';
import { createThemedStyles } from '../../shared/theme/ThemeProvider';
import { radius, spacing, touchTarget, typography } from '../../shared/theme/tokens';
import { Button, StatusMessage } from '../../shared/ui/controls';
import {
  retryTravelPlanningRestore, retryTravelPlanningWrite, saveTravelNote, toggleVisited,
} from './travelPlanningSlice';

export function TravelPlanningPanel({ code }: { code: string }) {
  const dispatch = useAppDispatch();
  const planning = useAppSelector((state) => state.travelPlanning);
  const { colors, styles } = useStyles();
  const savedNote = planning.notes[code] ?? '';
  const visited = planning.visited.includes(code);
  const [draft, setDraft] = useState(savedNote);

  useEffect(() => {
    setDraft(savedNote);
  }, [code, savedNote]);

  return (
    <View style={styles.panel}>
      <View style={styles.headingRow}>
        <Feather name="map-pin" size={20} color={colors.primary} />
        <Text accessibilityRole="header" style={styles.heading}>My travel plans</Text>
      </View>
      {planning.status === 'loading' ? <StatusMessage text="Loading your saved travel plans…" /> : null}
      {planning.status === 'loadError' ? (
        <>
          <StatusMessage error text="Travel plans could not be loaded. Your saved data has not been changed." />
          <Button label="Retry loading travel plans" icon="refresh-cw" kind="secondary" onPress={() => dispatch(retryTravelPlanningRestore())} />
        </>
      ) : null}
      {planning.status === 'ready' ? (
        <>
          <Button
            kind={visited ? 'secondary' : 'primary'}
            icon={visited ? 'check-circle' : 'map-pin'}
            label={visited ? 'Visited · tap to mark not visited' : 'Mark as visited'}
            onPress={() => dispatch(toggleVisited(code))}
          />
          <Text style={styles.label}>Personal notes</Text>
          <TextInput
            accessibilityLabel="Personal travel notes"
            accessibilityHint="Notes are saved on this device for your account"
            style={styles.input}
            placeholder="What would you like to see or remember here?"
            placeholderTextColor={colors.muted}
            multiline
            numberOfLines={4}
            maxLength={500}
            textAlignVertical="top"
            value={draft}
            onChangeText={setDraft}
          />
          <Text style={styles.hint}>{draft.length}/500 characters · available offline</Text>
          <Button
            icon="save"
            label="Save travel note"
            disabled={draft.trim() === savedNote}
            onPress={() => dispatch(saveTravelNote({ code, text: draft }))}
          />
          {savedNote ? (
            <Button kind="quiet" icon="trash-2" label="Delete travel note" onPress={() => {
              dispatch(saveTravelNote({ code, text: '' }));
              setDraft('');
            }} />
          ) : null}
          {planning.writeError ? (
            <>
              <StatusMessage error text="Changes are on screen, but saving them failed. Retry before closing the app." />
              <Button kind="secondary" label="Retry saving travel plans" onPress={() => dispatch(retryTravelPlanningWrite())} />
            </>
          ) : null}
          {planning.recovered ? <StatusMessage text="Some invalid saved travel-plan data was skipped." /> : null}
        </>
      ) : null}
    </View>
  );
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  panel: {
    padding: spacing.medium, borderWidth: 1, borderColor: colors.softBorder,
    borderRadius: radius.panel, backgroundColor: colors.surface, gap: spacing.medium,
  },
  headingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.small },
  heading: { ...typography.section, color: colors.heading, flex: 1 },
  label: { ...typography.label, color: colors.heading },
  hint: { ...typography.caption, color: colors.muted },
  input: {
    minHeight: touchTarget * 2, borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.control, color: colors.text,
    backgroundColor: colors.input, padding: spacing.medium, ...typography.copy,
  },
}));
