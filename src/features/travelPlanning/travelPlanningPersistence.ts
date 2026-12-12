import { createListenerMiddleware } from '@reduxjs/toolkit';

import {
  failedTravelPlanningRestore, restoredTravelPlanning, retryTravelPlanningWrite,
  settledTravelPlanningWrite, type TravelPlanningState,
} from './travelPlanningSlice';
import { loadTravelPlanning, saveTravelPlanning } from './travelPlanningStorage';

type State = { travelPlanning: TravelPlanningState };

export function createTravelPlanningPersistence() {
  const listener = createListenerMiddleware<State>();
  const pendingWrites = new Map<number, Promise<void>>();

  listener.startListening({
    predicate: (_, next, previous) => next.travelPlanning.status === 'loading' && (
      previous.travelPlanning.status !== 'loading' ||
      previous.travelPlanning.session !== next.travelPlanning.session
    ),
    effect: async (_, api) => {
      const { ownerId, session } = api.getState().travelPlanning;
      if (ownerId === null) return;
      try {
        await pendingWrites.get(ownerId);
        const saved = await loadTravelPlanning(ownerId);
        api.dispatch(restoredTravelPlanning({ session, ...saved }));
      } catch {
        api.dispatch(failedTravelPlanningRestore(session));
      }
    },
  });

  listener.startListening({
    predicate: (action, next, previous) => {
      const current = next.travelPlanning;
      const old = previous.travelPlanning;
      return current.status === 'ready' && current.session === old.session && (
        current.revision !== old.revision ||
        (retryTravelPlanningWrite.match(action) && old.writeError)
      );
    },
    effect: async (_, api) => {
      const { ownerId, session, revision, visited, notes } = api.getState().travelPlanning;
      if (ownerId === null) return;
      const previousWrite = pendingWrites.get(ownerId) ?? Promise.resolve();
      const write = previousWrite.catch(() => {}).then(async () => {
        let failed = false;
        try {
          await saveTravelPlanning(ownerId, { visited, notes });
        } catch {
          failed = true;
        }
        api.dispatch(settledTravelPlanningWrite({ session, revision, failed }));
      });
      pendingWrites.set(ownerId, write);
      await write;
      if (pendingWrites.get(ownerId) === write) pendingWrites.delete(ownerId);
    },
  });

  return listener;
}
