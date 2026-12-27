import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { signIn, signUp, signInWithGoogle } from '@/data/session';
import { colors, radius, shadow, useThemeName, useThemedStyles } from '@/constants/theme';

export default function Auth({ onDone }: { onDone?: () => void }) {
  useThemeName();
  const styles = useThemedStyles(() => ({
    wrap: { flex: 1, backgroundColor: colors.bg, padding: 24, justifyContent: 'center' as const, gap: 14 },
    brand: { fontSize: 12, fontWeight: '900' as const, color: colors.primary, letterSpacing: 2, textAlign: 'center' as const },
    title: { fontSize: 28, fontWeight: '800' as const, color: colors.text, textAlign: 'center' as const },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 20, gap: 12, borderWidth: 1, borderColor: colors.border, ...shadow },
    input: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 14, fontSize: 16, color: colors.text, backgroundColor: colors.input },
    button: { backgroundColor: colors.primary, paddingVertical: 14, borderRadius: radius.md, alignItems: 'center' as const },
    buttonText: { color: colors.onPrimary, fontWeight: '700' as const, fontSize: 16 },
    googleBtn: { backgroundColor: colors.surfaceAlt, paddingVertical: 14, borderRadius: radius.md, alignItems: 'center' as const, borderWidth: 1, borderColor: colors.border },
    googleText: { color: colors.text, fontWeight: '700' as const, fontSize: 16 },
    divider: { textAlign: 'center' as const, color: colors.textMuted, fontSize: 13 },
    toggle: { alignItems: 'center' as const, padding: 8 },
    toggleText: { color: colors.primary, fontWeight: '600' as const },
    info: { fontSize: 14, color: colors.textMuted, textAlign: 'center' as const },
    error: { fontSize: 14, color: colors.danger, backgroundColor: colors.dangerBg, padding: 12, borderRadius: radius.md },
  }));

  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!email.trim() || password.length < 6) {
      setError('E-posta gir ve en az 6 karakterli şifre seç.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      if (mode === 'in') {
        await signIn(email.trim(), password);
      } else {
        await signUp(email.trim(), password);
        await signIn(email.trim(), password);
      }
      onDone?.();
    } catch (e: any) {
      setError(e?.message ?? 'Bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const google = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch (e: any) {
      setError(e?.message ?? 'Google girişi başarısız.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.wrap} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Text style={styles.brand}>LINGOLI</Text>
      <Text style={styles.title}>{mode === 'in' ? 'Giriş yap' : 'Hesap oluştur'}</Text>

      <View style={styles.card}>
        <Pressable style={[styles.googleBtn, loading && { opacity: 0.6 }]} onPress={google} disabled={loading}>
          <Text style={styles.googleText}>Google ile devam et</Text>
        </Pressable>
        <Text style={styles.divider}>veya</Text>

        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="E-posta"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="Şifre (en az 6 karakter)"
          placeholderTextColor={colors.textMuted}
          secureTextEntry
        />
        <Pressable style={[styles.button, loading && { opacity: 0.6 }]} onPress={submit} disabled={loading}>
          <Text style={styles.buttonText}>{mode === 'in' ? 'Giriş yap' : 'Kayıt ol'}</Text>
        </Pressable>
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      <Pressable style={styles.toggle} onPress={() => setMode(mode === 'in' ? 'up' : 'in')}>
        <Text style={styles.toggleText}>
          {mode === 'in' ? 'Hesabın yok mu? Kayıt ol' : 'Zaten hesabın var mı? Giriş yap'}
        </Text>
      </Pressable>
    </KeyboardAvoidingView>
  );
}