import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, Switch } from 'react-native';
import { loadWords } from '@/data/userWords';
import { PairPicker } from '@/components/pair-picker';
import { Axolotl } from '@/components/axolotl';
import { useSession, signOut } from '@/data/session';
import Auth from './auth';
import { UI_LANGS, UI_LANG_LABEL, setUiLang, useUiLang } from '@/data/uiLang';
import { t } from '@/i18n/strings';
import { colors, radius, shadow, setTheme, useThemeName, useThemedStyles } from '@/constants/theme';

export default function Account() {
  const themeName = useThemeName();
  const ui = useUiLang();
  const { session, ready } = useSession();
  const styles = useThemedStyles(() => ({
    container: { padding: 20, paddingTop: 56, paddingBottom: 120, gap: 18, flexGrow: 1 },
    brand: { fontSize: 12, fontWeight: '900' as const, color: colors.primary, letterSpacing: 2 },
    title: { fontSize: 28, fontWeight: '800' as const, color: colors.text },
    hero: { alignItems: 'center' as const, gap: 6, paddingVertical: 10 },
    avatar: { width: 84, height: 84, borderRadius: 42, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center' as const, justifyContent: 'center' as const, ...shadow },
    name: { fontSize: 20, fontWeight: '800' as const, color: colors.text },
    sub: { fontSize: 14, color: colors.textMuted },
    stats: { flexDirection: 'row' as const, gap: 10 },
    stat: { flex: 1, borderRadius: radius.lg, padding: 16, alignItems: 'center' as const, ...shadow },
    statNum: { fontSize: 22, fontWeight: '800' as const, color: colors.onPrimary },
    statLabel: { fontSize: 12, fontWeight: '600' as const, marginTop: 2, color: colors.onPrimary },
    section: { fontSize: 13, color: colors.textMuted, fontWeight: '700' as const, textTransform: 'uppercase' as const, letterSpacing: 0.6 },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, overflow: 'hidden' as const, borderWidth: 1, borderColor: colors.border, ...shadow },
    row: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const, padding: 18, borderBottomWidth: 1, borderBottomColor: colors.border },
    rowText: { fontSize: 16, color: colors.text, fontWeight: '600' as const },
    chips: { flexDirection: 'row' as const, gap: 8, padding: 14, flexWrap: 'wrap' as const },
    chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: colors.surfaceAlt },
    chipActive: { backgroundColor: colors.primary },
    chipText: { color: colors.textMuted, fontWeight: '600' as const, fontSize: 13 },
    chipTextActive: { color: colors.onPrimary },
    debug: { fontSize: 13, color: colors.textMuted, padding: 12, backgroundColor: colors.surface, borderRadius: radius.md },
  }));

  const [count, setCount] = useState(0);

  useEffect(() => {
    loadWords().then((w) => setCount(w.length));
  }, [session]);

  if (!ready) {
    return (
      <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.container}>
        <Text style={styles.brand}>LINGOLI</Text>
        <Text style={styles.title}>{t(ui, 'account')}</Text>
        <Text style={styles.debug}>
          Oturum yükleniyor... (ready = false){'\n'}
          URL: {process.env.EXPO_PUBLIC_SUPABASE_URL ? 'var' : 'YOK'}{'\n'}
          ANON KEY: {process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ? 'var' : 'YOK'}
        </Text>
      </ScrollView>
    );
  }

  if (!session) {
    return (
      <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.container}>
        <Text style={styles.brand}>LINGOLI</Text>
        <Text style={styles.title}>{t(ui, 'account')}</Text>
        <Auth />
      </ScrollView>
    );
  }

  const email = session.user.email ?? 'Kullanıcı';

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.container}>
      <Text style={styles.brand}>LINGOLI</Text>
      <Text style={styles.title}>{t(ui, 'account')}</Text>

      <View style={styles.hero}>
        <View style={styles.avatar}>
          <Axolotl size={56} />
        </View>
        <Text style={styles.name}>{email}</Text>
        <Text style={styles.sub}>{t(ui, 'heroSub')}</Text>
      </View>

      <View style={styles.stats}>
        <View style={[styles.stat, { backgroundColor: colors.primary }]}>
          <Text style={styles.statNum}>{count}</Text>
          <Text style={styles.statLabel}>{t(ui, 'words_count')}</Text>
        </View>
        <View style={[styles.stat, { backgroundColor: colors.mint }]}>
          <Text style={styles.statNum}>3</Text>
          <Text style={styles.statLabel}>{t(ui, 'languages')}</Text>
        </View>
        <View style={[styles.stat, { backgroundColor: colors.accent }]}>
          <Text style={styles.statNum}>AI</Text>
          <Text style={styles.statLabel}>{t(ui, 'teacher')}</Text>
        </View>
      </View>

      <Text style={styles.section}>{t(ui, 'pairSection')}</Text>
      <PairPicker />

      <Text style={styles.section}>{t(ui, 'language')}</Text>
      <View style={styles.card}>
        <View style={styles.chips}>
          {UI_LANGS.map((l) => (
            <Pressable key={l} onPress={() => setUiLang(l)} style={[styles.chip, ui === l && styles.chipActive]}>
              <Text style={[styles.chipText, ui === l && styles.chipTextActive]}>{UI_LANG_LABEL[l]}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Text style={styles.section}>{t(ui, 'appearance')}</Text>
      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.rowText}>{t(ui, 'darkMode')}</Text>
          <Switch
            value={themeName === 'light'}
            onValueChange={(on) => setTheme(on ? 'light' : 'dark')}
            trackColor={{ false: colors.border, true: colors.primary }}
          />
        </View>
        <Pressable style={[styles.row, { borderBottomWidth: 0 }]} onPress={signOut}>
          <Text style={[styles.rowText, { color: colors.danger }]}>{t(ui, 'logout')}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}