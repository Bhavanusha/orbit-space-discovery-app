import AsyncStorage from '@react-native-async-storage/async-storage';
import { configureStore } from '@reduxjs/toolkit';
import { discoveryApi } from '../features/discovery/discoveryApi';
import { reducers } from './slices';

export const store = configureStore({
  reducer: { ...reducers, [discoveryApi.reducerPath]: discoveryApi.reducer },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(discoveryApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
let persistenceStarted = false;
export function startPersistence() {
  if (persistenceStarted) return;
  persistenceStarted = true;
  let previousFavourites = store.getState().favourites.items;
  let previousNews = store.getState().offline.news;
  let previousApod = store.getState().offline.apod;
  store.subscribe(() => {
    const state = store.getState();
    if (state.favourites.items === previousFavourites && state.offline.news === previousNews && state.offline.apod === previousApod) return;
    previousFavourites = state.favourites.items;
    previousNews = state.offline.news;
    previousApod = state.offline.apod;
    void AsyncStorage.multiSet([
      ['orbit:favourites', JSON.stringify(previousFavourites)],
      ['orbit:offline', JSON.stringify({ news: previousNews, apod: previousApod })],
    ]).catch(() => undefined);
  });
}
