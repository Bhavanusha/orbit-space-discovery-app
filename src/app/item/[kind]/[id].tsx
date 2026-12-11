import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View, type ImageStyle } from 'react-native';
import { Screen } from '../../../components/Screen';
import { EmptyState, ErrorState, LoadingState } from '../../../components/States';
import { useGetApodQuery, useGetArticleQuery } from '../../../features/discovery/discoveryApi';
import { cacheItem, toggleFavourite } from '../../../store/slices';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { colors, radius, spacing } from '../../../theme/tokens';

export default function DetailsScreen() {
  const { kind, id } = useLocalSearchParams<{ kind: 'news' | 'apod'; id: string }>();
  const dispatch = useAppDispatch();
  const online = useAppSelector((state) => state.offline.isOnline);
  const newsCache = useAppSelector((state) => state.offline.news);
  const apodCache = useAppSelector((state) => state.offline.apod);
  const favourites = useAppSelector((state) => state.favourites.items);
  const newsQuery = useGetArticleQuery(id, { skip: kind !== 'news' || !online || !id });
  const apodQuery = useGetApodQuery(id, { skip: kind !== 'apod' || !online || !id });
  const cached = kind === 'apod'
    ? apodCache?.id === id ? apodCache : favourites.find((item) => item.kind === 'apod' && item.id === id) ?? null
    : newsCache.find((item) => item.id === id) ?? favourites.find((item) => item.kind === 'news' && item.id === id) ?? null;
  const item = (kind === 'apod' ? apodQuery.data : newsQuery.data) ?? cached;
  const isFavourite = !!item && favourites.some((entry) => entry.kind === item.kind && entry.id === item.id);

  useEffect(() => { if (newsQuery.data) dispatch(cacheItem(newsQuery.data)); }, [dispatch, newsQuery.data]);
  useEffect(() => { if (apodQuery.data) dispatch(cacheItem(apodQuery.data)); }, [dispatch, apodQuery.data]);

  if (!item && (newsQuery.isLoading || apodQuery.isLoading)) return <Screen><LoadingState label="Opening this discovery…" /></Screen>;
  if (!item && (newsQuery.isError || apodQuery.isError)) return <Screen><View style={styles.center}><Pressable onPress={() => router.back()} style={styles.back}><Feather name="arrow-left" size={18} color={colors.text} /><Text style={styles.backText}>Back</Text></Pressable><ErrorState message="This item isn’t saved on the device and couldn’t be loaded." onRetry={() => { if (kind === 'news') void newsQuery.refetch(); else void apodQuery.refetch(); }} /></View></Screen>;
  if (!item) return <Screen><EmptyState title="Discovery unavailable" body="Return to the feed and choose another story." /></Screen>;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.nav}><Pressable onPress={() => router.back()} style={styles.back}><Feather name="arrow-left" size={18} color={colors.text} /><Text style={styles.backText}>Back</Text></Pressable><Pressable onPress={() => dispatch(toggleFavourite(item))} style={styles.save} accessibilityLabel={isFavourite ? 'Remove favourite' : 'Save favourite'}><Feather name="heart" size={19} color={isFavourite ? colors.danger : colors.text} /></Pressable></View>
        {item.imageUrl ? <Image source={{ uri: item.imageUrl }} style={styles.image} resizeMode="cover" /> : <View style={[styles.image, styles.imageFallback]}><Feather name={item.kind === 'apod' ? 'play-circle' : 'globe'} size={38} color={colors.cyan} /></View>}
        <Text style={styles.kicker}>{item.source.toUpperCase()}</Text>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.date}>{item.publishedAt.slice(0, 10)}</Text>
        <Text style={styles.body}>{item.summary}</Text>
        {item.externalUrl ? <Pressable onPress={() => void Linking.openURL(item.externalUrl!)} style={styles.external}><Text style={styles.externalText}>Open original source</Text><Feather name="external-link" size={16} color={colors.cyan} /></Pressable> : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({ content: { padding: spacing.md, paddingBottom: 38 }, center: { flex: 1, padding: spacing.md }, nav: { height: 48, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm }, back: { minHeight: 44, minWidth: 70, flexDirection: 'row', alignItems: 'center', gap: 7 }, backText: { color: colors.text, fontWeight: '600' }, save: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill, backgroundColor: colors.surface }, image: { height: 245, width: '100%', borderRadius: radius.lg, backgroundColor: colors.surfaceRaised, marginBottom: spacing.lg } as ImageStyle, imageFallback: { alignItems: 'center', justifyContent: 'center' }, kicker: { color: colors.cyan, fontSize: 10, letterSpacing: 1.3, fontWeight: '800', marginBottom: 9 }, title: { color: colors.text, fontSize: 27, lineHeight: 34, fontWeight: '800', letterSpacing: -0.5 }, date: { color: colors.muted, fontSize: 12, marginTop: 10 }, body: { color: '#D2D9E9', fontSize: 15, lineHeight: 25, marginTop: spacing.lg }, external: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 15, backgroundColor: colors.surface, borderRadius: radius.md, marginTop: spacing.xl }, externalText: { color: colors.cyan, fontWeight: '700', fontSize: 13 } });
