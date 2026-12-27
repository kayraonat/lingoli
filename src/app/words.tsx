import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView } from 'react-native';
import { addWord, loadWords, removeWord, type UserWord } from '@/data/userWords';
import { usePrefs, LANGS, LANG_LABEL, type Lang } from '@/data/prefs';
import { useUiLang } from '@/data/uiLang';
import { t } from '@/i18n/strings';
import { PairPicker } from '@/components/pair-picker';
import { colors, radius, shadow, useThemeName, useThemedStyles } from '@/constants/theme';

function LangChips({ value, onChange, styles }: { value: Lang; onChange: (l: Lang) => void; styles: any }) {
  return (
    <View style={styles.chips}>
      {LANGS.map((l) => (
        <Pressable key={l} onPress={() => onChange(l)} style={[styles.chip, value === l && styles.chipActive]}>
          <Text style={[styles.chipText, value === l && styles.chipTextActive]}>{LANG_LABEL[l]}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export default function Words() {
  useThemeName();
  const ui = useUiLang();
  const styles = useThemedStyles(() => ({
    container: { padding: 20, paddingTop: 56, paddingBottom: 120, gap: 16, flexGrow: 1 },
    brand: { fontSize: 12, fontWeight: '900' as const, color: colors.primary, letterSpacing: 2 },
    title: { fontSize: 28, fontWeight: '800' as const, color: colors.text },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 20, gap: 10, borderWidth: 1, borderColor: colors.border, ...shadow },
    label: { fontSize: 12, color: colors.textMuted, textTransform: 'uppercase' as const, letterSpacing: 0.6, fontWeight: '600' as const },
    sub: { fontSize: 13, color: colors.textMuted, fontWeight: '600' as const, marginTop: 4 },
    chips: { flexDirection: 'row' as const, gap: 8, flexWrap: 'wrap' as const },
    chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: colors.surfaceAlt },
    chipActive: { backgroundColor: colors.primary },
    chipText: { color: colors.textMuted, fontWeight: '600' as const, fontSize: 13 },
    chipTextActive: { color: colors.onPrimary },
    input: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 12, fontSize: 16, color: colors.text, backgroundColor: colors.input },
    button: { backgroundColor: colors.primary, paddingVertical: 14, borderRadius: radius.md, alignItems: 'center' as const, minHeight: 50, justifyContent: 'center' as const, marginTop: 6 },
    buttonText: { color: colors.onPrimary, fontWeight: '700' as const, fontSize: 16 },
    wordRow: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
    wordText: { fontSize: 16, color: colors.text },
    hint: { fontSize: 12, color: colors.textMuted },
    explain: { fontSize: 15, color: colors.text },
    error: { fontSize: 15, color: colors.danger, backgroundColor: colors.dangerBg, padding: 14, borderRadius: radius.md },
  }));

  const { source, target } = usePrefs();
  const [words, setWords] = useState<UserWord[]>([]);
  const [fromLang, setFromLang] = useState<Lang>(source);
  const [toLang, setToLang] = useState<Lang>(target);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadWords().then(setWords);
  }, []);

  const pickFrom = (l: Lang) => {
    setFromLang(l);
    if (l === toLang) setToLang(LANGS.find((x) => x !== l)!);
  };
  const pickTo = (l: Lang) => {
    setToLang(l);
    if (l === fromLang) setFromLang(LANGS.find((x) => x !== l)!);
  };

  const onAdd = async () => {
    if (!from.trim() || !to.trim()) {
      setError(t(ui, 'empty'));
      return;
    }
    setError(null);
    setWords(await addWord({ from: from.trim(), to: to.trim(), fromLang, toLang }));
    setFrom('');
    setTo('');
  };

  const visible = words.filter((w) => w.fromLang === source && w.toLang === target);

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.container}>
      <Text style={styles.brand}>Lingoli</Text>
      <Text style={styles.title}>{t(ui, 'words')}</Text>

      <PairPicker />

      <View style={styles.card}>
        <Text style={styles.label}>{t(ui, 'newWord')}</Text>

        <Text style={styles.sub}>{t(ui, 'wordLang')}</Text>
        <LangChips value={fromLang} onChange={pickFrom} styles={styles} />
        <TextInput
          style={styles.input}
          value={from}
          onChangeText={setFrom}
          placeholder={`${LANG_LABEL[fromLang]}`}
          placeholderTextColor={colors.textMuted}
        />

        <Text style={styles.sub}>{t(ui, 'translationLang')}</Text>
        <LangChips value={toLang} onChange={pickTo} styles={styles} />
        <TextInput
          style={styles.input}
          value={to}
          onChangeText={setTo}
          placeholder={`${LANG_LABEL[toLang]}`}
          placeholderTextColor={colors.textMuted}
        />

        <Pressable style={styles.button} onPress={onAdd}>
          <Text style={styles.buttonText}>{t(ui, 'add')}</Text>
        </Pressable>
        {error && <Text style={styles.error}>{error}</Text>}
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>
          {LANG_LABEL[source]} → {LANG_LABEL[target]} ({visible.length})
        </Text>
        {visible.length === 0 && <Text style={styles.explain}>{t(ui, 'noWords')}</Text>}
        {visible.map((w) => (
          <Pressable key={w.id} onLongPress={async () => setWords(await removeWord(w.id))} style={styles.wordRow}>
            <Text style={styles.wordText}>{w.from} = {w.to}</Text>
          </Pressable>
        ))}
        {visible.length > 0 && <Text style={styles.hint}>{t(ui, 'longPress')}</Text>}
      </View>

      <Text style={styles.hint}>{t(ui, 'changePairHint')}</Text>
    </ScrollView>
  );
}