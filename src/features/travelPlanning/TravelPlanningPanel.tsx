import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../app/store';
import { createThemedStyles } from '../../shared/theme/ThemeProvider';
import { cardShadow, radius, spacing, touchTarget, typography } from '../../shared/theme/tokens';
import { TravelStamp } from '../../shared/ui/TravelStamp';
import { Button, StatusMessage } from '../../shared/ui/controls';
import {
  retryTravelPlanningRestore, retryTravelPlanningWrite, saveTravelNote, toggleVisited,
} from './travelPlanningSlice';

export function TravelPlanningPanel({ code }: { code: string }) {
  const dispatch = useAppDispatch();
  const planning = useAppSelector((state) => state.travelPlanning);
  const { styles } = useStyles();
  const savedNote = planning.notes[code] ?? '';
  const visited = planning.visited.includes(code);

  return (
    <View style={styles.panel}>
      <View style={styles.headingRow}>
        <TravelStamp icon="book-open" tone="yellow" />
        <Text accessibilityRole="header" style={styles.heading}>My Travel Plans</Text>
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
            kind={visited ? 'quiet' : 'secondary'}
            icon={visited ? 'check-circle' : 'map-pin'}
            label={visited ? 'Visited · tap to mark not visited' : 'Mark as visited'}
            onPress={() => dispatch(toggleVisited(code))}
          />
          <TravelNoteEditor key={JSON.stringify([planning.session, code, savedNote])} code={code} savedNote={savedNote} />
          {planning.writeError ? (
            <>
              <StatusMessage error text="Changes are on screen, but saving them failed. Retry before closing the app." />
              <Button kind="secondary" label="Retry saving travel plans" onPress={() => dispatch(retryTravelPlanningWrite())} />
            </>
          ) : null}
          {!planning.writeError && planning.revision !== planning.persistedRevision && (
            <StatusMessage text="Saving travel plans to this device." />
          )}
          {planning.recovered ? <StatusMessage text="Some invalid saved travel-plan data was skipped." /> : null}
        </>
      ) : null}
    </View>
  );
}

function TravelNoteEditor({ code, savedNote }: { code: string; savedNote: string }) {
  const dispatch = useAppDispatch();
  const { colors, styles } = useStyles();
  const [draft, setDraft] = useState(savedNote);
  const [focused, setFocused] = useState(false);

  return (
    <>
      <View style={styles.noteHeader}>
        <Text style={styles.label}>Personal notes</Text>
        <Text style={styles.hint}>{draft.length}/500 characters</Text>
      </View>
      <TextInput
        accessibilityLabel="Personal travel notes"
        accessibilityHint="Notes are saved on this device for your account"
        style={[styles.input, focused && styles.focused]}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="What would you like to see or remember here?"
        placeholderTextColor={colors.muted}
        multiline
        numberOfLines={4}
        maxLength={500}
        textAlignVertical="top"
        value={draft}
        onChangeText={setDraft}
      />
      <Text style={styles.hint}>Saved on this device for offline use.</Text>
      <View style={styles.noteActions}>
        <Button
          icon="save"
          label="Save travel note"
          disabled={draft.trim() === savedNote}
          onPress={() => dispatch(saveTravelNote({ code, text: draft }))}
        />
        {savedNote ? (
          <Button
            kind="danger"
            icon="trash-2"
            label="Delete travel note"
            onPress={() => dispatch(saveTravelNote({ code, text: '' }))}
          />
        ) : null}
      </View>
    </>
  );
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  panel: {
    ...cardShadow,
    padding: spacing.medium, borderWidth: 1, borderColor: colors.softBorder,
    borderRadius: radius.panel, backgroundColor: colors.paper, gap: spacing.medium,
  },
  headingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.small },
  noteHeader: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: spacing.small },
  noteActions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.small },
  focused: { borderColor: colors.primary },
  heading: { ...typography.section, color: colors.heading, flex: 1 },
  label: { ...typography.label, color: colors.heading },
  hint: { ...typography.caption, color: colors.muted, fontVariant: ['tabular-nums'] },
  input: {
    minHeight: touchTarget * 2, borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.control, color: colors.text,
    backgroundColor: colors.input, padding: spacing.medium, ...typography.copy,
  },
}));
