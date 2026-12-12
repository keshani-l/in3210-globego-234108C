import { describe, expect, test } from '@jest/globals';

import { signedIn, signedOut } from '../../auth/authSlice';
import {
  restoredTravelPlanning, saveTravelNote, toggleVisited, travelPlanningReducer,
} from '../travelPlanningSlice';

const user = (id: number) => signedIn({
  user: { id, firstName: 'Demo', lastName: 'User', username: 'demo', email: 'demo@example.com' },
  expiresAt: Date.now() + 60_000,
});

describe('travel planning state', () => {
  test('saves visited codes and deduplicates toggles', () => {
    let state = travelPlanningReducer(undefined, user(1));
    state = travelPlanningReducer(state, restoredTravelPlanning({ session: state.session, visited: [], notes: {}, recovered: false }));
    state = travelPlanningReducer(state, toggleVisited('LKA'));
    expect(state.visited).toEqual(['LKA']);
    state = travelPlanningReducer(state, toggleVisited('LKA'));
    expect(state.visited).toEqual([]);
    expect(travelPlanningReducer(state, toggleVisited('not-code')).visited).toEqual([]);
  });

  test('trims, updates, and deletes per-country notes', () => {
    let state = travelPlanningReducer(undefined, user(1));
    state = travelPlanningReducer(state, restoredTravelPlanning({ session: state.session, visited: [], notes: {}, recovered: false }));
    state = travelPlanningReducer(state, saveTravelNote({ code: 'LKA', text: '  Sigiriya  ' }));
    expect(state.notes).toEqual({ LKA: 'Sigiriya' });
    state = travelPlanningReducer(state, saveTravelNote({ code: 'LKA', text: '' }));
    expect(state.notes).toEqual({});
  });

  test('keeps user accounts separate and resets memory on logout', () => {
    let state = travelPlanningReducer(undefined, user(1));
    const session = state.session;
    state = travelPlanningReducer(state, restoredTravelPlanning({ session, visited: [], notes: {}, recovered: false }));
    state = travelPlanningReducer(state, toggleVisited('JPN'));
    state = travelPlanningReducer(state, signedOut(undefined));
    expect(state.visited).toEqual([]);
    state = travelPlanningReducer(state, user(2));
    expect(state.status).toBe('loading');
    state = travelPlanningReducer(state, restoredTravelPlanning({ session, visited: ['JPN'], notes: {}, recovered: false }));
    expect(state.visited).toEqual([]);
  });
});
