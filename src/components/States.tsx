import { Feather } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme/tokens';

export function LoadingState({ label = 'Loading discoveries…' }: { label?: string }) {
  return <View style={styles.center}><ActivityIndicator color={colors.cyan} /><Text style={styles.message}>{label}</Text></View>;
}

export function EmptyState({ title, body, icon = 'moon' }: { title: string; body: string; icon?: React.ComponentProps<typeof Feather>['name'] }) {
  return <View style={styles.empty}><View style={styles.icon}><Feather name={icon} size={22} color={colors.cyan} /></View><Text style={styles.title}>{title}</Text><Text style={styles.message}>{body}</Text></View>;
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <View style={styles.error}><Feather name="alert-circle" size={23} color={colors.danger} /><Text style={styles.title}>Couldn’t load Orbit</Text><Text style={styles.message}>{message}</Text><Pressable onPress={onRetry} style={styles.retry}><Text style={styles.retryText}>Try again</Text></Pressable></View>;
}

const styles = StyleSheet.create({
  center: { padding: spacing.xl, alignItems: 'center', gap: spacing.sm },
  empty: { paddingHorizontal: spacing.xl, paddingVertical: 52, alignItems: 'center', gap: spacing.sm, borderRadius: radius.lg, backgroundColor: colors.surface },
  icon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accentSoft, marginBottom: 6 },
  title: { color: colors.text, fontSize: 17, fontWeight: '700', textAlign: 'center' },
  message: { color: colors.muted, fontSize: 13, lineHeight: 19, textAlign: 'center' },
  error: { marginTop: spacing.xl, padding: spacing.xl, alignItems: 'center', gap: spacing.sm, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, backgroundColor: colors.surface },
  retry: { backgroundColor: colors.accentSoft, minHeight: 44, paddingHorizontal: spacing.lg, borderRadius: radius.pill, justifyContent: 'center', marginTop: 4 },
  retryText: { color: colors.text, fontWeight: '700' },
});
