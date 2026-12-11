import { Feather } from '@expo/vector-icons';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Screen } from '../../components/Screen';
import { register } from '../../features/auth/authApi';
import { colors, radius, spacing } from '../../theme/tokens';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError('');
    if (name.trim().length < 2) { setError('Enter your name.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('Enter a valid email address.'); return; }
    if (password.length < 6) { setError('Use a password with at least 6 characters.'); return; }
    setBusy(true);
    try {
      await register(name, email.trim(), password);
      router.replace({ pathname: '/login', params: { registered: '1' } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register right now.');
    } finally { setBusy(false); }
  }

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.brandMark}><Feather name="user-plus" size={22} color={colors.cyan} /></View>
          <Text style={styles.eyebrow}>JOIN THE CREW</Text>
          <Text style={styles.title}>Create{ '\n' }your account.</Text>
          <Text style={styles.subtitle}>Save the discoveries you want to come back to.</Text>
          <View style={styles.form}>
            <Text style={styles.label}>FULL NAME</Text><TextInput value={name} onChangeText={setName} placeholder="Your name" placeholderTextColor="#66738E" style={styles.input} accessibilityLabel="Full name" />
            <Text style={styles.label}>EMAIL</Text><TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com" placeholderTextColor="#66738E" style={styles.input} accessibilityLabel="Email" />
            <Text style={styles.label}>PASSWORD</Text><TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="At least 6 characters" placeholderTextColor="#66738E" style={styles.input} accessibilityLabel="Password" />
            {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
            <Pressable disabled={busy} onPress={() => void submit()} style={[styles.primary, busy && { opacity: 0.65 }]}>{busy ? <ActivityIndicator color={colors.background} /> : <><Text style={styles.primaryText}>Create account</Text><Feather name="arrow-up-right" size={18} color={colors.background} /></>}</Pressable>
          </View>
          <View style={styles.footerRow}><Text style={styles.footer}>Already have an account?</Text><Link href="/login" style={styles.link}>Sign in</Link></View>
          <Text style={styles.note}>Registration is simulated with DummyJSON for this assignment.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'center', padding: spacing.xl }, brandMark: { width: 54, height: 54, borderRadius: 18, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 30 },
  eyebrow: { color: colors.cyan, fontSize: 10, fontWeight: '800', letterSpacing: 2, marginBottom: 12 }, title: { color: colors.text, fontSize: 40, lineHeight: 46, fontWeight: '800', letterSpacing: -1.5 }, subtitle: { color: colors.muted, fontSize: 15, lineHeight: 22, marginTop: 12 },
  form: { marginTop: 28, gap: 9 }, label: { color: colors.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1.3, marginTop: 4 }, input: { minHeight: 50, color: colors.text, paddingHorizontal: 16, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, borderRadius: radius.md, fontSize: 14 },
  error: { color: colors.danger, fontSize: 13 }, primary: { marginTop: 8, minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, borderRadius: radius.md, backgroundColor: colors.cyan }, primaryText: { color: colors.background, fontSize: 15, fontWeight: '800' },
  footerRow: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 24 }, footer: { color: colors.muted, fontSize: 13 }, link: { color: colors.cyan, fontSize: 13, fontWeight: '700' }, note: { color: '#7584A1', fontSize: 11, textAlign: 'center', marginTop: 26 },
});
