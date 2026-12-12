import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { readCountryDetails, readCountryList, saveCountryDetails, saveCountryList, type CacheEntry } from './countryCacheStorage';
import type { CountryDetails, CountrySummary } from './countryData';

type Resource<T> = {
  status: 'idle' | 'loading' | 'ready';
  entry?: CacheEntry<T>;
  persistedAt?: number;
  writeRequestId?: string;
  writeError?: boolean;
};
type CountryCacheState = {
  list: Resource<CountrySummary[]>;
  details: Partial<Record<string, Resource<CountryDetails>>>;
};
type ThunkState = { state: { countryCache: CountryCacheState } };

export const restoreCountryList = createAsyncThunk<CacheEntry<CountrySummary[]> | null, void, ThunkState>(
  'countryCache/restoreList', readCountryList,
  { condition: (_, { getState }) => getState().countryCache.list.status === 'idle' },
);

export const restoreCountryDetails = createAsyncThunk<CacheEntry<CountryDetails> | null, string, ThunkState>(
  'countryCache/restoreDetails', readCountryDetails,
  { condition: (id, { getState }) => getState().countryCache.details[id] === undefined },
);

const selectResource = (state: CountryCacheState, id: string | undefined) => id ? state.details[id] : state.list;

export const persistCountryCache = createAsyncThunk<number, string | undefined, ThunkState>(
  'countryCache/persist',
  async (id, { getState }) => {
    const cache = getState().countryCache;
    if (id) {
      const entry = cache.details[id]?.entry;
      if (entry) {
        await saveCountryDetails(entry);
        return entry.updatedAt;
      }
    } else if (cache.list.entry) {
      await saveCountryList(cache.list.entry);
      return cache.list.entry.updatedAt;
    }
    throw new Error('No country data to save');
  },
  { condition: (id, { getState }) => {
    const resource = selectResource(getState().countryCache, id);
    return Boolean(resource?.entry && !resource.writeRequestId);
  } },
);

const initialState: CountryCacheState = { list: { status: 'idle' }, details: {} };

const slice = createSlice({
  name: 'countryCache',
  initialState,
  reducers: {
    countryListReceived(state, { payload }: PayloadAction<CacheEntry<CountrySummary[]>>) {
      state.list = { status: 'ready', entry: payload, persistedAt: state.list.persistedAt };
    },
    countryDetailsReceived(state, { payload }: PayloadAction<CacheEntry<CountryDetails>>) {
      const id = payload.data.id;
      state.details[id] = { status: 'ready', entry: payload, persistedAt: state.details[id]?.persistedAt };
    },
  },
  extraReducers: (build) => build
    .addCase(restoreCountryList.pending, (state) => { state.list.status = 'loading'; })
    .addCase(restoreCountryList.fulfilled, (state, { payload }) => {
      if (state.list.status === 'loading') state.list = { status: 'ready', entry: payload ?? undefined, persistedAt: payload?.updatedAt };
    })
    .addCase(restoreCountryDetails.pending, (state, { meta }) => {
      state.details[meta.arg] = { status: 'loading' };
    })
    .addCase(restoreCountryDetails.fulfilled, (state, { meta, payload }) => {
      if (state.details[meta.arg]?.status === 'loading') {
        state.details[meta.arg] = { status: 'ready', entry: payload ?? undefined, persistedAt: payload?.updatedAt };
      }
    })
    .addCase(persistCountryCache.pending, (state, { meta }) => {
      const resource = selectResource(state, meta.arg);
      if (resource) resource.writeRequestId = meta.requestId;
    })
    .addCase(persistCountryCache.fulfilled, (state, { meta, payload }) => {
      const resource = selectResource(state, meta.arg);
      if (!resource) return;
      resource.persistedAt = payload;
      if (resource.writeRequestId !== meta.requestId) return;
      delete resource.writeError;
      delete resource.writeRequestId;
    })
    .addCase(persistCountryCache.rejected, (state, { meta }) => {
      const resource = selectResource(state, meta.arg);
      if (resource?.writeRequestId !== meta.requestId) return;
      resource.writeError = true;
      delete resource.writeRequestId;
    }),
});

export const { countryListReceived, countryDetailsReceived } = slice.actions;
export const countryCacheReducer = slice.reducer;
