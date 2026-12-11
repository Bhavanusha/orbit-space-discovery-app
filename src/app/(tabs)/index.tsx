import { Feather } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { router } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { DiscoveryCard } from '../../components/DiscoveryCard';
import { Screen } from '../../components/Screen';
import { EmptyState, ErrorState, LoadingState } from '../../components/States';
import { useGetApodQuery, useGetNewsQuery } from '../../features/discovery/discoveryApi';
import { SESSION_STORAGE_KEY } from '../../features/auth/sessionStorage';
import type { DiscoveryItem } from '../../features/discovery/types';
import { cacheApod, cacheNews, signedOut, toggleFavourite } from '../../store/slices';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { colors, spacing } from '../../theme/tokens';

export default function HomeScreen() {
  const dispatch = useAppDispatch();
  const session = useAppSelector((state) => state.session.session);
  const isOnline = useAppSelector((state) => state.offline.isOnline);
  const cachedNews = useAppSelector((state) => state.offline.news);
  const cachedApod = useAppSelector((state) => state.offline.apod);
  const favourites = useAppSelector((state) => state.favourites.items);
  const newsQuery = useGetNewsQuery();
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const apodQuery = useGetApodQuery(today);
  const news = newsQuery.data ?? cachedNews;
  const apod = apodQuery.data ?? cachedApod;
  const hasCache = news.length > 0 || !!apod;
  const loading = !hasCache && (newsQuery.isLoading || apodQuery.isLoading);

  useEffect(() => { if (newsQuery.data?.length) dispatch(cacheNews(newsQuery.data)); }, [dispatch, newsQuery.data]);
  useEffect(() => { if (apodQuery.data) dispatch(cacheApod(apodQuery.data)); }, [dispatch, apodQuery.data]);

  async function logout() {
    await SecureStore.deleteItemAsync(SESSION_STORAGE_KEY).catch(() => undefined);
    dispatch(signedOut());
  }
  function openItem(item: DiscoveryItem) {
    router.push({ pathname: '/item/[kind]/[id]', params: { kind: item.kind, id: item.id } });
  }
  function isFavourite(item: DiscoveryItem) { return favourites.some((entry) => entry.kind === item.kind && entry.id === item.id); }
  async function refresh() {
    if (!isOnline) return;
    await Promise.all([newsQuery.refetch(), apodQuery.refetch()]);
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={newsQuery.isFetching || apodQuery.isFetching} onRefresh={() => void refresh()} tintColor={colors.cyan} colors={[colors.cyan]} />}>
        <View style={styles.topline}>
          <View><Text style={styles.overline}>ORBIT · SPACE & SCIENCE</Text><Text style={styles.greeting}>Hello, {session?.user.firstName || 'Explorer'} <Text>✦</Text></Text></View>
          <Pressable onPress={() => void logout()} accessibilityRole="button" accessibilityLabel="Sign out" style={styles.logout}><Feather name="log-out" size={18} color={colors.muted} /></Pressable>
        </View>
        <Text style={styles.subtitle}>Your daily signal from the cosmos.</Text>
        <View style={styles.sectionHead}><Text style={styles.sectionTitle}>Today in the universe</Text><Text style={styles.date}>{today}</Text></View>
        {apod ? <DiscoveryCard item={apod} favourite={isFavourite(apod)} onPress={() => openItem(apod)} onToggleFavourite={() => dispatch(toggleFavourite(apod))} /> : null}

        <View style={[styles.sectionHead, styles.newsHead]}><View><Text style={styles.sectionTitle}>Spaceflight news</Text><Text style={styles.sectionHint}>The latest beyond our atmosphere</Text></View><Feather name="arrow-down-right" size={18} color={colors.cyan} /></View>
        {loading && <LoadingState />}
        {!loading && newsQuery.isError && news.length === 0 && <ErrorState message={isOnline ? 'Check your connection and retry.' : 'There are no saved spaceflight stories on this device yet.'} onRetry={() => void refresh()} />}
        {!loading && news.length === 0 && !newsQuery.isError && <EmptyState title="Nothing in the feed yet" body="Pull down to refresh the latest spaceflight stories." icon="radio" />}
        {news.map((item) => <DiscoveryCard key={`news-${item.id}`} item={item} compact favourite={isFavourite(item)} onPress={() => openItem(item)} onToggleFavourite={() => dispatch(toggleFavourite(item))} />)}
        {!!newsQuery.error && news.length > 0 && <Text style={styles.stale}>Showing your last saved news list.</Text>}
        <Text style={styles.credit}>News by Spaceflight News API · Images by NASA APOD</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, paddingBottom: 34 }, topline: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  overline: { color: colors.cyan, fontSize: 9, letterSpacing: 1.8, fontWeight: '800' }, greeting: { color: colors.text, fontSize: 27, fontWeight: '800', marginTop: 5, letterSpacing: -0.7 }, logout: { minWidth: 44, minHeight: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  subtitle: { color: colors.muted, fontSize: 13, marginTop: 3, marginBottom: 26 }, sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 13 }, sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '700' }, date: { color: colors.muted, fontSize: 11 }, newsHead: { marginTop: 12 }, sectionHint: { color: colors.muted, fontSize: 11, marginTop: 4 }, stale: { color: colors.muted, textAlign: 'center', fontSize: 11, marginVertical: 6 }, credit: { color: '#65718B', textAlign: 'center', fontSize: 10, marginTop: 12 },
});
