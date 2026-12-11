import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { DiscoveryCard } from '../../components/DiscoveryCard';
import { EmptyState } from '../../components/States';
import { Screen } from '../../components/Screen';
import type { DiscoveryItem } from '../../features/discovery/types';
import { toggleFavourite } from '../../store/slices';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { colors, spacing } from '../../theme/tokens';

export default function FavouritesScreen() {
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.favourites.items);
  function openItem(item: DiscoveryItem) { router.push({ pathname: '/item/[kind]/[id]', params: { kind: item.kind, id: item.id } }); }
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.overline}>YOUR COLLECTION</Text>
        <Text style={styles.title}>Saved for later.</Text>
        <Text style={styles.subtitle}>Your favourites stay with you, even offline.</Text>
        {items.length === 0 ? <EmptyState title="Your collection is waiting" body="Tap the heart on any story or picture to keep it here." icon="heart" /> : <View style={styles.list}>{items.map((item) => <DiscoveryCard key={`${item.kind}-${item.id}`} item={item} compact favourite onPress={() => openItem(item)} onToggleFavourite={() => dispatch(toggleFavourite(item))} />)}</View>}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({ content: { padding: spacing.md, paddingBottom: 32 }, overline: { color: colors.cyan, fontSize: 10, letterSpacing: 1.8, fontWeight: '800', marginTop: 14 }, title: { color: colors.text, fontSize: 30, fontWeight: '800', letterSpacing: -0.8, marginTop: 6 }, subtitle: { color: colors.muted, fontSize: 13, marginTop: 7, marginBottom: 24 }, list: { marginTop: 5 } });
