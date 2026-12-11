import { Feather } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { Link, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Screen } from '../../components/Screen';
import { login } from '../../features/auth/authApi';
import { SESSION_STORAGE_KEY } from '../../features/auth/sessionStorage';
import { signedIn } from '../../store/slices';
import { useAppDispatch } from '../../store/hooks';
import { colors, radius, spacing } from '../../theme/tokens';

export default function LoginScreen() {
  const dispatch = useAppDispatch();
  const { registered } = useLocalSearchParams<{ registered?: string }>();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError('');
    if (!username.trim() || password.length < 6) { setError('Enter a username and a password with at least 6 characters.'); return; }
    setBusy(true);
    try {
      const session = await login(username.trim(), password);
      await SecureStore.setItemAsync(SESSION_STORAGE_KEY, JSON.stringify(session));
      dispatch(signedIn(session));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in right now.');
    } finally { setBusy(false); }
  }

  return (
    <Screen>
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.brandMark}><Feather name="send" size={25} color={colors.cyan} /></View>
          <Text style={styles.eyebrow}>YOUR WINDOW TO THE UNIVERSE</Text>
          <Text style={styles.title}>Welcome to{ '\n' }Orbit.</Text>
          <Text style={styles.subtitle}>Spaceflight stories and a little wonder from above.</Text>

          <View style={styles.form}>
            {registered === '1' && <Text style={styles.success}>Registration received. Sign in with a DummyJSON account to continue.</Text>}
            <Text style={styles.label}>USERNAME</Text>
            <TextInput value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} placeholder="Your DummyJSON username" placeholderTextColor="#66738E" style={styles.input} accessibilityLabel="Username" returnKeyType="next" />
            <Text style={styles.label}>PASSWORD</Text>
            <TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="At least 6 characters" placeholderTextColor="#66738E" style={styles.input} accessibilityLabel="Password" onSubmitEditing={() => void submit()} />
            {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
            <Pressable disabled={busy} onPress={() => void submit()} style={({ pressed }) => [styles.primary, pressed && styles.pressed, busy && styles.disabled]}>
              {busy ? <ActivityIndicator color={colors.background} /> : <><Text style={styles.primaryText}>Sign in</Text><Feather name="arrow-up-right" size={18} color={colors.background} /></>}
            </Pressable>
          </View>
          <View style={styles.footerRow}><Text style={styles.footer}>New to Orbit?</Text><Link href="/register" style={styles.link}>Create account</Link></View>
          <Text style={styles.demo}>Demo login: emilys · emilyspass</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 }, content: { flexGrow: 1, justifyContent: 'center', padding: spacing.xl },
  brandMark: { width: 54, height: 54, borderRadius: 18, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 30 },
  eyebrow: { color: colors.cyan, fontSize: 10, fontWeight: '800', letterSpacing: 2, marginBottom: 12 },
  title: { color: colors.text, fontSize: 42, lineHeight: 48, fontWeight: '800', letterSpacing: -1.5 }, subtitle: { color: colors.muted, fontSize: 15, lineHeight: 22, marginTop: 12, maxWidth: 310 },
  form: { marginTop: 34, gap: 10 }, label: { color: colors.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1.4, marginTop: 4 },
  input: { minHeight: 52, color: colors.text, paddingHorizontal: 16, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, borderRadius: radius.md, fontSize: 14 },
  error: { color: colors.danger, fontSize: 13, lineHeight: 18 }, success: { color: colors.success, fontSize: 12, lineHeight: 18 }, primary: { marginTop: 10, minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, borderRadius: radius.md, backgroundColor: colors.cyan }, primaryText: { color: colors.background, fontSize: 15, fontWeight: '800' }, pressed: { opacity: 0.82 }, disabled: { opacity: 0.65 },
  footerRow: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 24 }, footer: { color: colors.muted, fontSize: 13 }, link: { color: colors.cyan, fontSize: 13, fontWeight: '700' }, demo: { color: '#7584A1', fontSize: 11, textAlign: 'center', marginTop: 32 },
});
