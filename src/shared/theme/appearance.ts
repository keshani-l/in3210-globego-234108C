import AsyncStorage from '@react-native-async-storage/async-storage';

export const appearances = ['light', 'dark', 'system'] as const;
export type Appearance = (typeof appearances)[number];
export type ColorMode = 'light' | 'dark';

const storageKey = 'globego.appearance.v1';
let pendingWrite = Promise.resolve();

export function resolveAppearance(preference: Appearance, system: ColorMode | null | undefined): ColorMode {
  return preference === 'system' ? (system === 'dark' ? 'dark' : 'light') : preference;
}

export async function restoreAppearance(): Promise<Appearance> {
  try {
    await pendingWrite;
    const value = await AsyncStorage.getItem(storageKey);
    return value === 'light' || value === 'dark' ? value : 'system';
  } catch {
    return 'system';
  }
}

export function saveAppearance(preference: Appearance) {
  const write = pendingWrite.then(() => AsyncStorage.setItem(storageKey, preference));
  pendingWrite = write.catch(() => {});
  return write;
}
