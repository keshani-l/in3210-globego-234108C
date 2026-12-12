import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';

import type { CountryDetails, CountrySummary } from './countryData';
import { countryCodeSchema, countryDetailsSchema, countrySummarySchema } from './countrySchemas';

export type CacheEntry<T> = { data: T; updatedAt: number };

const prefix = 'globego.countries.v1';
const listKey = `${prefix}.list`;
const detailsKey = (id: string) => `${prefix}.details.${id}`;
const listSchema = z.array(countrySummarySchema).min(1)
  .refine((countries) => new Set(countries.map(({ id }) => id)).size === countries.length);
const pendingWrites = new Map<string, Promise<void>>();

async function read<T>(key: string, data: z.ZodType<T>): Promise<CacheEntry<T> | null> {
  try {
    await pendingWrites.get(key)?.catch(() => {});
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) return null;
    const parsed = z.object({ version: z.literal(1), updatedAt: z.number().int().positive(), data })
      .safeParse(JSON.parse(raw));
    return parsed.success ? { data: parsed.data.data, updatedAt: parsed.data.updatedAt } : null;
  } catch {
    return null;
  }
}

function write<T>(key: string, entry: CacheEntry<T>) {
  const value = JSON.stringify({ version: 1, ...entry });
  const previous = pendingWrites.get(key) ?? Promise.resolve();
  const next = previous.catch(() => {}).then(() => AsyncStorage.setItem(key, value));
  pendingWrites.set(key, next);
  return next.finally(() => {
    if (pendingWrites.get(key) === next) pendingWrites.delete(key);
  });
}

export const readCountryList = () => read(listKey, listSchema);
export const readCountryDetails = (id: string) => countryCodeSchema.safeParse(id).success
  ? read(detailsKey(id), countryDetailsSchema.refine((country) => country.id === id))
  : Promise.resolve(null);

export function saveCountryList(entry: CacheEntry<CountrySummary[]>) {
  return write(listKey, { ...entry, data: listSchema.parse(entry.data) });
}

export function saveCountryDetails(entry: CacheEntry<CountryDetails>) {
  const data = countryDetailsSchema.parse(entry.data);
  return write(detailsKey(data.id), { ...entry, data });
}
