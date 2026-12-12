import { beforeEach, expect, jest, test } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { resolveAppearance, restoreAppearance, saveAppearance } from '../appearance';
import { palettes } from '../tokens';

jest.mock('react-native', () => ({ Platform: { OS: 'web' } }));

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

const key = 'globego.appearance.v1';
const getItem = jest.mocked(AsyncStorage.getItem);
const setItem = jest.mocked(AsyncStorage.setItem);
const disk = new Map<string, string>();

beforeEach(() => {
  jest.resetAllMocks();
  disk.clear();
  getItem.mockImplementation(async (name) => disk.get(name) ?? null);
  setItem.mockImplementation(async (name, value) => { disk.set(name, value); });
});

test('persists and restores Light, Dark and System under one device preference', async () => {
  await saveAppearance('dark');
  expect(disk.get(key)).toBe('dark');
  await expect(restoreAppearance()).resolves.toBe('dark');
  await saveAppearance('light');
  await expect(restoreAppearance()).resolves.toBe('light');
  await saveAppearance('system');
  expect(disk.get(key)).toBe('system');
  await expect(restoreAppearance()).resolves.toBe('system');
});

test('uses System when a saved preference is missing, invalid or unreadable', async () => {
  await expect(restoreAppearance()).resolves.toBe('system');
  disk.set(key, 'sepia');
  await expect(restoreAppearance()).resolves.toBe('system');
  getItem.mockRejectedValueOnce(new Error('Read unavailable'));
  await expect(restoreAppearance()).resolves.toBe('system');
});

test('resolves System from the current OS scheme and respects explicit overrides', () => {
  expect(resolveAppearance('system', 'light')).toBe('light');
  expect(resolveAppearance('system', 'dark')).toBe('dark');
  expect(resolveAppearance('system', null)).toBe('light');
  expect(resolveAppearance('light', 'dark')).toBe('light');
  expect(resolveAppearance('dark', 'light')).toBe('dark');
});

test('serializes rapid changes so the latest choice is restored', async () => {
  let release!: () => void;
  const blocked = new Promise<void>((resolve) => { release = resolve; });
  setItem.mockImplementationOnce(async (name, value) => { await blocked; disk.set(name, value); });
  const first = saveAppearance('dark');
  const second = saveAppearance('light');
  const restored = restoreAppearance();
  await Promise.resolve();
  expect(setItem).toHaveBeenCalledTimes(1);
  release();
  await Promise.all([first, second]);
  await expect(restored).resolves.toBe('light');
});

test('allows a retry after a storage write fails', async () => {
  setItem.mockRejectedValueOnce(new Error('Write unavailable'));
  await expect(saveAppearance('dark')).rejects.toThrow('Write unavailable');
  await saveAppearance('dark');
  await expect(restoreAppearance()).resolves.toBe('dark');
});

function luminance(hex: string) {
  const channels = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

test('keeps core text and control label contrasts at 4.5:1 or higher in both themes', () => {
  for (const color of Object.values(palettes)) {
    const pairs = [
      [color.heading, color.background], [color.heading, color.surface],
      [color.text, color.surface], [color.heading, color.input], [color.muted, color.background], [color.muted, color.input],
      [color.onPrimary, color.primary], [color.primary, color.surface], [color.primary, color.tint],
      [color.coralInk, color.surface],
      [color.heading, color.paper], [color.text, color.paper], [color.muted, color.paper],
      [color.heading, color.coral], [color.heading, color.pink], [color.heading, color.yellow], [color.heading, color.lavender],
      [color.text, color.lavender], [color.danger, color.surface], [color.danger, color.dangerSurface], [color.heading, color.tint],
    ];
    for (const [foreground, background] of pairs) {
      const levels = [luminance(foreground), luminance(background)];
      expect((Math.max(...levels) + 0.05) / (Math.min(...levels) + 0.05)).toBeGreaterThanOrEqual(4.5);
    }
  }
});
