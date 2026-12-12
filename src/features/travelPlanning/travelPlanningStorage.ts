import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';

const countryCode = z.string().regex(/^[A-Z]{3}$/);
const storageSchema = z.object({
  version: z.literal(1),
  visited: z.array(z.unknown()),
  notes: z.record(z.string(), z.unknown()),
});

const keyFor = (ownerId: number) => `globego.travel-planning.v1.${ownerId}`;

export type SavedTravelPlanning = { visited: string[]; notes: Record<string, string> };

export async function loadTravelPlanning(ownerId: number): Promise<SavedTravelPlanning & { recovered: boolean }> {
  const raw = await AsyncStorage.getItem(keyFor(ownerId));
  if (raw === null) return { visited: [], notes: {}, recovered: false };
  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return { visited: [], notes: {}, recovered: true };
  }
  const result = storageSchema.safeParse(payload);
  if (!result.success) return { visited: [], notes: {}, recovered: true };
  const visited = [...new Set(result.data.visited.filter(
    (value): value is string => countryCode.safeParse(value).success,
  ))].sort();
  const notes: Record<string, string> = {};
  let discarded = visited.length !== result.data.visited.length;
  for (const [code, value] of Object.entries(result.data.notes)) {
    if (!countryCode.safeParse(code).success || typeof value !== 'string' || value.length > 500) {
      discarded = true;
    } else if (value.trim()) {
      notes[code] = value.trim();
    }
  }
  return { visited, notes, recovered: discarded };
}

export function saveTravelPlanning(ownerId: number, value: SavedTravelPlanning) {
  return AsyncStorage.setItem(keyFor(ownerId), JSON.stringify({ version: 1, ...value }));
}
