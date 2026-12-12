import { beforeEach, describe, expect, jest, test } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { store } from '../../../app/store';
import { retryTravelPlanningWrite, saveTravelNote, selectTravelPlanningUnsaved } from '../../travelPlanning/travelPlanningSlice';
import { authApi } from '../authApi';
import { signedIn } from '../authSlice';
import { endSession, restoreSession, UnsavedTravelPlansError } from '../sessionActions';
import { readSession, saveSession } from '../sessionStorage';

jest.mock('react-native', () => ({ Platform: { OS: 'android' } }));
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
}));
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'device-only',
}));

const user = { id: 1, firstName: 'Emily', lastName: 'Johnson', username: 'emilys', email: 'demo@example.com' };
function makeToken(exp: number) {
  const payload = btoa(JSON.stringify({ exp })).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `eyJhbGciOiJIUzI1NiJ9.${payload}.signature`;
}

beforeEach(() => {
  Platform.OS = 'android';
  jest.resetAllMocks();
  jest.mocked(SecureStore.getItemAsync).mockResolvedValue(null);
});

describe('session storage', () => {
  test('saves to SecureStore and restores the native profile without a network request', async () => {
    const exp = Math.floor(Date.now() / 1000) + 60;
    const session = { user, accessToken: makeToken(exp) };
    await saveSession(session);
    const [key, value, options] = jest.mocked(SecureStore.setItemAsync).mock.calls[0];
    expect(JSON.parse(value)).toEqual(session);
    expect(options?.keychainAccessible).toBe(SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY);
    jest.mocked(SecureStore.getItemAsync).mockResolvedValue(value);
    const network = jest.spyOn(globalThis, 'fetch');
    try {
      await store.dispatch(restoreSession());
      expect(SecureStore.getItemAsync).toHaveBeenCalledWith(key, options);
      expect(store.getState().auth).toEqual({ status: 'signedIn', user, expiresAt: exp * 1000 });
      expect(JSON.stringify(store.getState())).not.toContain(session.accessToken);
      expect(network).not.toHaveBeenCalled();
    } finally {
      network.mockRestore();
    }
  });

  test.each(['expired', 'malformed'])('discards %s native session data', async (kind) => {
    const expired = { user, accessToken: makeToken(Math.floor(Date.now() / 1000) - 1) };
    jest.mocked(SecureStore.getItemAsync).mockResolvedValue(kind === 'expired' ? JSON.stringify(expired) : '{');
    await expect(readSession()).resolves.toBeNull();
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledTimes(1);
  });

  test('discards a native record with an invalid token', async () => {
    jest.mocked(SecureStore.getItemAsync).mockResolvedValue(JSON.stringify({ user, accessToken: 'invalid' }));
    await expect(readSession()).resolves.toBeNull();
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledTimes(1);
  });

  test('logout removes secure data and resets auth state and API cache', async () => {
    jest.mocked(SecureStore.getItemAsync).mockResolvedValue(JSON.stringify({ user, accessToken: makeToken(Math.floor(Date.now() / 1000) + 60) }));
    await store.dispatch(restoreSession());
    await store.dispatch(authApi.endpoints.login.initiate(0));
    expect(Object.keys(store.getState().authApi.mutations)).toHaveLength(1);
    await store.dispatch(endSession('logout'));
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledTimes(1);
    expect(store.getState().auth.status).toBe('signedOut');
    expect(store.getState().authApi.mutations).toEqual({});
  });

  test('keeps web sessions in memory and clears them on logout', async () => {
    Platform.OS = 'web';
    const session = { user, accessToken: makeToken(Math.floor(Date.now() / 1000) + 60) };
    await saveSession(session);
    await expect(readSession()).resolves.toEqual(session);
    await store.dispatch(endSession('logout'));
    await expect(readSession()).resolves.toBeNull();
    expect(SecureStore.getItemAsync).not.toHaveBeenCalled();
    expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
    expect(SecureStore.deleteItemAsync).not.toHaveBeenCalled();
  });

  test('reports a native logout failure and allows a retry', async () => {
    jest.mocked(SecureStore.getItemAsync).mockResolvedValue(JSON.stringify({ user, accessToken: makeToken(Math.floor(Date.now() / 1000) + 60) }));
    await store.dispatch(restoreSession());
    jest.mocked(SecureStore.deleteItemAsync).mockRejectedValueOnce(new Error('Secure storage unavailable'));
    await expect(store.dispatch(endSession('logout'))).rejects.toThrow('Secure storage unavailable');
    expect(store.getState().auth.status).toBe('signedIn');
    await store.dispatch(endSession('logout'));
    expect(store.getState().auth.status).toBe('signedOut');
  });
});

async function waitForPlanning(predicate: () => boolean) {
  if (predicate()) return;
  await new Promise<void>((resolve) => {
    const unsubscribe = store.subscribe(() => {
      if (predicate()) {
        unsubscribe();
        resolve();
      }
    });
  });
}

test('blocks logout during a pending or failed travel-plan write until retry saves the change', async () => {
  const token = makeToken(Math.floor(Date.now() / 1000) + 60);
  jest.mocked(SecureStore.getItemAsync).mockResolvedValue(JSON.stringify({ user, accessToken: token }));
  await store.dispatch(restoreSession());
  await waitForPlanning(() => store.getState().travelPlanning.status === 'ready');
  let failWrite!: (error: Error) => void;
  const write = new Promise<void>((_, reject) => { failWrite = reject; });
  jest.mocked(AsyncStorage.setItem).mockReturnValueOnce(write);
  store.dispatch(saveTravelNote({ code: 'LKA', text: 'Sigiriya' }));
  await expect(store.dispatch(endSession('logout'))).rejects.toBeInstanceOf(UnsavedTravelPlansError);
  failWrite(new Error('Storage full'));
  await waitForPlanning(() => store.getState().travelPlanning.writeError);
  await expect(store.dispatch(endSession('logout'))).rejects.toBeInstanceOf(UnsavedTravelPlansError);
  expect(SecureStore.deleteItemAsync).not.toHaveBeenCalled();
  expect(store.getState().travelPlanning.notes).toEqual({ LKA: 'Sigiriya' });

  jest.mocked(AsyncStorage.setItem).mockResolvedValueOnce(undefined);
  store.dispatch(retryTravelPlanningWrite());
  await waitForPlanning(() => !selectTravelPlanningUnsaved(store.getState()));
  await store.dispatch(endSession('logout'));
  expect(store.getState().auth.status).toBe('signedOut');
  expect(AsyncStorage.setItem).toHaveBeenLastCalledWith(
    'globego.travel-planning.v1.1', JSON.stringify({ version: 1, visited: [], notes: { LKA: 'Sigiriya' } }),
  );
});

test('recovers a failed write after expiry only for the original account', async () => {
  const expiresAt = Date.now() + 60_000;
  store.dispatch(signedIn({ user, expiresAt }));
  await waitForPlanning(() => store.getState().travelPlanning.status === 'ready');
  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('Storage full'));
  store.dispatch(saveTravelNote({ code: 'LKA', text: 'Original account only' }));
  await waitForPlanning(() => store.getState().travelPlanning.writeError);
  await store.dispatch(endSession('expired'));
  expect(store.getState().auth).toMatchObject({ status: 'signedOut', notice: expect.stringContaining('same account') });

  store.dispatch(signedIn({ user: { ...user, id: 2 }, expiresAt }));
  await waitForPlanning(() => store.getState().travelPlanning.status === 'ready');
  expect(store.getState().travelPlanning.notes).toEqual({});
  await store.dispatch(endSession('logout'));

  store.dispatch(signedIn({ user, expiresAt }));
  await waitForPlanning(() => store.getState().travelPlanning.status === 'ready');
  expect(store.getState().travelPlanning).toMatchObject({ notes: { LKA: 'Original account only' }, writeError: true });
  jest.mocked(AsyncStorage.setItem).mockResolvedValueOnce(undefined);
  store.dispatch(retryTravelPlanningWrite());
  await waitForPlanning(() => !selectTravelPlanningUnsaved(store.getState()));
  await store.dispatch(endSession('logout'));
});
