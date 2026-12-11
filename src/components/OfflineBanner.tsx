import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing } from '../theme/tokens';

export function OfflineBanner() {
  const insets = useSafeAreaInsets();
  return (
    <View accessibilityRole="alert" style={[styles.banner, { paddingTop: insets.top }]}>
      <Feather name="wifi-off" size={15} color="#FFD59D" />
      <Text style={styles.label}>Offline mode · showing your saved discoveries</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { minHeight: 38, paddingHorizontal: spacing.md, paddingBottom: 7, backgroundColor: colors.offline, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  label: { color: '#FFE2BC', fontSize: 12, fontWeight: '600' },
});
