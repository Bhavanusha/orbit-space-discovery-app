import { Feather } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { colors } from '../../theme/tokens';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarStyle: { height: 72, paddingTop: 9, paddingBottom: 12, backgroundColor: '#0C1221', borderTopColor: colors.border },
      tabBarActiveTintColor: colors.cyan,
      tabBarInactiveTintColor: colors.muted,
      tabBarLabelStyle: { fontSize: 10, fontWeight: '700' },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Discover', tabBarIcon: ({ color, size }) => <Feather name="compass" color={String(color || colors.muted)} size={size} /> }} />
      <Tabs.Screen name="favourites" options={{ title: 'Favourites', tabBarIcon: ({ color, size }) => <Feather name="heart" color={String(color || colors.muted)} size={size} /> }} />
    </Tabs>
  );
}
