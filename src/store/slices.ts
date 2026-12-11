import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthSession } from '../features/auth/authApi';
import type { DiscoveryItem } from '../features/discovery/types';

type SessionState = { ready: boolean; session: AuthSession | null };
const sessionSlice = createSlice({
  name: 'session',
  initialState: { ready: false, session: null } as SessionState,
  reducers: {
    sessionHydrated(state, action: PayloadAction<AuthSession | null>) { state.ready = true; state.session = action.payload; },
    signedIn(state, action: PayloadAction<AuthSession>) { state.ready = true; state.session = action.payload; },
    signedOut(state) { state.session = null; state.ready = true; },
  },
});

type PersistedState = { news: DiscoveryItem[]; apod: DiscoveryItem | null };
const favouritesSlice = createSlice({
  name: 'favourites',
  initialState: { items: [] as DiscoveryItem[] },
  reducers: {
    toggleFavourite(state, action: PayloadAction<DiscoveryItem>) {
      const index = state.items.findIndex((item) => item.kind === action.payload.kind && item.id === action.payload.id);
      if (index >= 0) state.items.splice(index, 1);
      else state.items.unshift(action.payload);
    },
    hydrateFavourites(state, action: PayloadAction<DiscoveryItem[]>) { state.items = action.payload; },
  },
});

const offlineSlice = createSlice({
  name: 'offline',
  initialState: { isOnline: true, news: [] as DiscoveryItem[], apod: null as DiscoveryItem | null },
  reducers: {
    connectionChanged(state, action: PayloadAction<boolean>) { state.isOnline = action.payload; },
    cacheNews(state, action: PayloadAction<DiscoveryItem[]>) { state.news = action.payload; },
    cacheApod(state, action: PayloadAction<DiscoveryItem>) { state.apod = action.payload; },
    cacheItem(state, action: PayloadAction<DiscoveryItem>) {
      if (action.payload.kind === 'apod') state.apod = action.payload;
      else if (!state.news.some((item) => item.id === action.payload.id)) state.news.unshift(action.payload);
    },
    hydrateOffline(state, action: PayloadAction<Pick<PersistedState, 'news' | 'apod'>>) {
      state.news = action.payload.news;
      state.apod = action.payload.apod;
    },
  },
});

export const { sessionHydrated, signedIn, signedOut } = sessionSlice.actions;
export const { toggleFavourite, hydrateFavourites } = favouritesSlice.actions;
export const { connectionChanged, cacheNews, cacheApod, cacheItem, hydrateOffline } = offlineSlice.actions;
export const reducers = { session: sessionSlice.reducer, favourites: favouritesSlice.reducer, offline: offlineSlice.reducer };
