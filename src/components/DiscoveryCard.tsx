import { Feather } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { DiscoveryItem } from '../features/discovery/types';
import { colors, radius, spacing } from '../theme/tokens';

type Props = { item: DiscoveryItem; favourite: boolean; onPress: () => void; onToggleFavourite: () => void; compact?: boolean };

export function DiscoveryCard({ item, favourite, onPress, onToggleFavourite, compact = false }: Props) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Open ${item.title}`} style={[styles.card, compact && styles.compact]}>
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} resizeMode="cover" style={[styles.image, compact && styles.compactImage]} />
      ) : (
        <View style={[styles.image, styles.imagePlaceholder, compact && styles.compactImage]}><Feather name={item.kind === 'apod' ? 'play-circle' : 'globe'} size={30} color={colors.cyan} /></View>
      )}
      <View style={styles.copy}>
        <Text style={styles.kicker}>{item.kind === 'apod' ? 'ASTRONOMY PICTURE' : item.source.toUpperCase()}</Text>
        <Text numberOfLines={2} style={styles.title}>{item.title}</Text>
        <Text numberOfLines={compact ? 2 : 3} style={styles.summary}>{item.summary}</Text>
        <View style={styles.bottomRow}>
          <Text style={styles.date}>{item.publishedAt.slice(0, 10)}</Text>
          <Pressable
            onPress={(event) => { event.stopPropagation(); onToggleFavourite(); }}
            accessibilityRole="button"
            accessibilityLabel={favourite ? 'Remove from favourites' : 'Add to favourites'}
            hitSlop={8}
            style={styles.favouriteButton}
          >
            <Feather name={favourite ? 'heart' : 'heart'} size={19} color={favourite ? colors.danger : colors.muted} />
            {favourite && <View style={styles.heartFill} />}
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { overflow: 'hidden', borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
  compact: { flexDirection: 'row', alignItems: 'stretch' },
  image: { height: 190, width: '100%', backgroundColor: colors.surfaceRaised },
  compactImage: { height: 'auto', width: 104, minHeight: 150 },
  imagePlaceholder: { alignItems: 'center', justifyContent: 'center' },
  copy: { padding: spacing.md, flex: 1 },
  kicker: { color: colors.cyan, fontSize: 10, fontWeight: '800', letterSpacing: 1.2, marginBottom: 8 },
  title: { color: colors.text, fontSize: 18, lineHeight: 24, fontWeight: '700' },
  summary: { color: colors.muted, fontSize: 13, lineHeight: 20, marginTop: 8 },
  bottomRow: { marginTop: spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  date: { color: colors.muted, fontSize: 11 },
  favouriteButton: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  heartFill: { position: 'absolute', height: 5, width: 5, borderRadius: 3, backgroundColor: colors.danger },
});
