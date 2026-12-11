import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import * as SecureStore from 'expo-secure-store';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { OfflineBanner } from '../components/OfflineBanner';
import type { AuthSession } from '../features/auth/authApi';
import { SESSION_STORAGE_KEY } from '../features/auth/sessionStorage';
import { discoveryApi } from '../features/discovery/discoveryApi';
import type { DiscoveryItem } from '../features/discovery/types';
import { connectionChanged, hydrateFavourites, hydrateOffline, sessionHydrated } from '../store/slices';
import { useAppSelector } from '../store/hooks';
import { startPersistence, store } from '../store/store';
import { colors } from '../theme/tokens';

function RootNavigator() {
  const [hydrated, setHydrated] = useState(false);
  const wasOnline = useRef(false);
  const router = useRouter();
  const segments = useSegments();
  const session = useAppSelector((state) => state.session);
  const isOnline = useAppSelector((state) => state.offline.isOnline);

  useEffect(() => {
    let mounted = true;
    void (async () => {
      let favouriteItems: DiscoveryItem[] = [];
      let offlineData: { news?: DiscoveryItem[]; apod?: DiscoveryItem | null } = {};
      let savedSession: AuthSession | null = null;
      try {
        const [favouritesRaw, offlineRaw, sessionRaw] = await Promise.all([
          AsyncStorage.getItem('orbit:favourites'), AsyncStorage.getItem('orbit:offline'), SecureStore.getItemAsync(SESSION_STORAGE_KEY),
        ]);
        if (favouritesRaw) favouriteItems = JSON.parse(favouritesRaw) as DiscoveryItem[];
        if (offlineRaw) offlineData = JSON.parse(offlineRaw) as typeof offlineData;
        if (sessionRaw) savedSession = JSON.parse(sessionRaw) as AuthSession;
      } catch {
        // A corrupt local snapshot should not keep the app from opening.
      }
      if (!mounted) return;
      store.dispatch(hydrateFavourites(Array.isArray(favouriteItems) ? favouriteItems : []));
      store.dispatch(hydrateOffline({ news: Array.isArray(offlineData.news) ? offlineData.news : [], apod: offlineData.apod ?? null }));
      store.dispatch(sessionHydrated(savedSession));
      startPersistence();
      const network = await NetInfo.fetch();
      const online = network.isConnected === true && network.isInternetReachable !== false;
      store.dispatch(connectionChanged(online));
      wasOnline.current = online;
      if (mounted) setHydrated(true);
    })();

    const unsubscribe = NetInfo.addEventListener((network) => {
      const online = network.isConnected === true && network.isInternetReachable !== false;
      store.dispatch(connectionChanged(online));
      if (online && !wasOnline.current) {
        store.dispatch(discoveryApi.util.invalidateTags(['News', 'Apod', 'Article']));
      }
      wasOnline.current = online;
    });
    return () => { mounted = false; unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const inAuth = segments[0] === '(auth)';
    if (!session.session && !inAuth) router.replace('/login');
    if (session.session && inAuth) router.replace('/(tabs)');
  }, [hydrated, router, segments, session.session]);

  if (!hydrated || !session.ready) {
    return <View style={styles.loading}><ActivityIndicator color={colors.cyan} /><Text style={styles.loadingText}>Preparing your sky map…</Text></View>;
  }

  return (
    <View style={styles.root}>
      {!isOnline && <OfflineBanner />}
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="item/[kind]/[id]" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="light" />
    </View>
  );
}

export default function RootLayout() {
  return <Provider store={store}><SafeAreaProvider><RootNavigator /></SafeAreaProvider></Provider>;
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: colors.background }, loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: colors.background }, loadingText: { color: colors.muted, fontSize: 13 } });
