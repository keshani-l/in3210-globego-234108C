import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { signedIn, signedOut } from '../auth/authSlice';

type PlanningStatus = 'idle' | 'loading' | 'ready' | 'loadError';
type TravelPlanningState = {
  ownerId: number | null;
  session: number;
  status: PlanningStatus;
  visited: string[];
  notes: Record<string, string>;
  revision: number;
  persistedRevision: number;
  writeError: boolean;
  recovered: boolean;
};

const validCode = (code: string) => /^[A-Z]{3}$/.test(code);

function initialState(session = 0, ownerId: number | null = null): TravelPlanningState {
  return {
    ownerId, session, status: ownerId === null ? 'idle' : 'loading',
    visited: [], notes: {}, revision: 0, persistedRevision: 0, writeError: false, recovered: false,
  };
}

const slice = createSlice({
  name: 'travelPlanning',
  initialState: initialState(),
  reducers: {
    toggleVisited(state, { payload }: PayloadAction<string>) {
      if (state.status !== 'ready' || !validCode(payload)) return;
      state.visited = state.visited.includes(payload)
        ? state.visited.filter((code) => code !== payload)
        : [...state.visited, payload].sort();
      state.revision++;
    },
    saveTravelNote(state, { payload }: PayloadAction<{ code: string; text: string }>) {
      if (state.status !== 'ready' || !validCode(payload.code)) return;
      const note = payload.text.trim().slice(0, 500);
      if ((state.notes[payload.code] ?? '') === note) return;
      if (note) state.notes[payload.code] = note;
      else delete state.notes[payload.code];
      state.revision++;
    },
    restoredTravelPlanning(state, { payload }: PayloadAction<{
      session: number; visited: string[]; notes: Record<string, string>; recovered: boolean; unsaved?: boolean;
    }>) {
      if (state.status !== 'loading' || state.session !== payload.session) return;
      state.visited = payload.visited;
      state.notes = payload.notes;
      state.recovered = payload.recovered;
      state.status = 'ready';
      if (payload.unsaved) {
        state.revision = 1;
        state.writeError = true;
      }
    },
    failedTravelPlanningRestore(state, { payload }: PayloadAction<number>) {
      if (state.status === 'loading' && state.session === payload) state.status = 'loadError';
    },
    retryTravelPlanningRestore(state) {
      if (state.status === 'loadError') state.status = 'loading';
    },
    settledTravelPlanningWrite(state, { payload }: PayloadAction<{
      session: number; revision: number; failed: boolean;
    }>) {
      if (state.session !== payload.session || state.revision !== payload.revision) return;
      state.writeError = payload.failed;
      if (!payload.failed) {
        state.persistedRevision = payload.revision;
        state.recovered = false;
      }
    },
    retryTravelPlanningWrite(state) {
      if (state.status === 'ready') state.writeError = false;
    },
  },
  extraReducers: (builder) => builder
    .addCase(signedIn, (state, action) => {
      if (state.ownerId !== action.payload.user.id) return initialState(state.session + 1, action.payload.user.id);
    })
    .addCase(signedOut, (state) => initialState(state.session + 1)),
});

export const {
  toggleVisited, saveTravelNote, restoredTravelPlanning, failedTravelPlanningRestore,
  retryTravelPlanningRestore, settledTravelPlanningWrite, retryTravelPlanningWrite,
} = slice.actions;
export const travelPlanningReducer = slice.reducer;
export type { TravelPlanningState };
export const selectTravelPlanning = (state: { travelPlanning: TravelPlanningState }) => state.travelPlanning;

export const selectTravelPlanningUnsaved = (state: { travelPlanning: TravelPlanningState }) =>
  state.travelPlanning.revision !== state.travelPlanning.persistedRevision;
