import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { SENTENCES } from '@/data/sentences';
import { loadWords, type UserWord } from '@/data/userWords';
import { usePrefs, LANG_LABEL } from '@/data/prefs';
import { useUiLang } from '@/data/uiLang';
import { t } from '@/i18n/strings';
import { checkAnswer, generateSentence, type Result, type Hint } from '@/lib/ai';
import { PairPicker } from '@/components/pair-picker';
import { colors, radius, shadow, useThemeName, useThemedStyles } from '@/constants/theme';

type Practice = { source_text: string; hints: Hint[] };

export default function Home() {
  useThemeName();
  const ui = useUiLang();
  const styles = useThemedStyles(() => ({
    container: { padding: 20, paddingTop: 56, paddingBottom: 120, gap: 16, flexGrow: 1 },
    brand: { fontSize: 12, fontWeight: '900' as const, color: colors.primary, letterSpacing: 2 },
    title: { fontSize: 28, fontWeight: '800' as const, color: colors.text },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 20, gap: 10, borderWidth: 1, borderColor: colors.border, ...shadow },
    label: { fontSize: 12, color: colors.textMuted, textTransform: 'uppercase' as const, letterSpacing: 0.6, fontWeight: '600' as const },
    sentence: { fontSize: 20, fontWeight: '700' as const, color: colors.text, lineHeight: 28 },
    hintBox: { backgroundColor: colors.hintBg, borderRadius: radius.sm, padding: 12, gap: 4 },
    hintText: { fontSize: 15, color: colors.hint, fontWeight: '600' as const },
    input: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 14, minHeight: 90, fontSize: 17, textAlignVertical: 'top' as const, color: colors.text, backgroundColor: colors.input },
    button: { backgroundColor: colors.primary, paddingVertical: 15, borderRadius: radius.md, alignItems: 'center' as const, justifyContent: 'center' as const, minHeight: 52 },
    buttonText: { color: colors.onPrimary, fontWeight: '700' as const, fontSize: 16 },
    ghostBtn: { alignItems: 'center' as const, padding: 8 },
    ghostText: { color: colors.primary, fontWeight: '600' as const },
    error: { fontSize: 15, color: colors.danger, backgroundColor: colors.dangerBg, padding: 14, borderRadius: radius.md },
    verdict: { fontSize: 22, fontWeight: '800' as const },
    explain: { fontSize: 15, color: colors.text, lineHeight: 22 },
  }));

  const { source, target } = usePrefs();
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [words, setWords] = useState<UserWord[]>([]);
  const [practice, setPractice] = useState<Practice | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [fallbackIndex, setFallbackIndex] = useState(0);

  useEffect(() => {
    loadWords().then(setWords);
  }, []);

  const loadPractice = async () => {
    setError(null);
    setResult(null);
    setAnswer('');
    setLoading(true);
    setPractice(null);
    const pool = words.filter((w) => w.fromLang === source && w.toLang === target);
    try {
      const g = await generateSentence(
        source,
        target,
        pool.slice(0, 5).map((w) => ({ from: w.from, to: w.to })),
        history.slice(-10)
      );
      setHistory((h) => [...h, g.source_text]);
      setPractice({ source_text: g.source_text, hints: g.hints });
    } catch (e: any) {
      const s = SENTENCES[fallbackIndex % SENTENCES.length];
      setFallbackIndex((i) => i + 1);
      setPractice({ source_text: s[source], hints: [] });
      setError(e?.message ?? t(ui, 'errSentence'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPractice();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, target, words.length]);

  const check = async () => {
    if (!answer.trim() || !practice) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      setResult(await checkAnswer(practice.source_text, answer, source, target));
    } catch (e: any) {
      setError(e?.message ?? t(ui, 'errGeneric'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.container}>
      <Text style={styles.brand}>Lingoli</Text>
      <Text style={styles.title}>{t(ui, 'practice')}</Text>

      <PairPicker />

      <View style={styles.card}>
        <Text style={styles.label}>{LANG_LABEL[source]}</Text>
        <Text style={styles.sentence}>{practice?.source_text ?? (loading ? '...' : '')}</Text>

        {practice && practice.hints.length > 0 && (
          <View style={styles.hintBox}>
            {practice.hints.map((h, i) => (
              <Text key={i} style={styles.hintText}>{h.word} = {h.translation}</Text>
            ))}
          </View>
        )}

        <Text style={styles.label}>{LANG_LABEL[target]} {t(ui, 'yourTranslation')}</Text>
        <TextInput
          style={styles.input}
          value={answer}
          onChangeText={setAnswer}
          placeholder={t(ui, 'writeHere')}
          placeholderTextColor={colors.textMuted}
          multiline
        />

        <Pressable style={[styles.button, loading && { opacity: 0.6 }]} onPress={check} disabled={loading}>
          {loading ? <ActivityIndicator color={colors.onPrimary} /> : <Text style={styles.buttonText}>{t(ui, 'check')}</Text>}
        </Pressable>

        <Pressable style={styles.ghostBtn} onPress={loadPractice} disabled={loading}>
          <Text style={styles.ghostText}>{t(ui, 'next')}</Text>
        </Pressable>
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      {result && (
        <View style={[styles.card, { borderLeftWidth: 4, borderLeftColor: result.dogru ? colors.success : colors.danger }]}>
          <Text style={[styles.verdict, { color: result.dogru ? colors.success : colors.danger }]}>
            {result.dogru ? t(ui, 'correct') : t(ui, 'wrong')}
          </Text>
          {!result.dogru && (
            <>
              <Text style={styles.label}>{t(ui, 'fixed')}</Text>
              <Text style={styles.sentence}>{result.duzeltilmis_cumle}</Text>
              <Text style={styles.label}>{t(ui, 'errorType')}: {result.hata_turu}</Text>
            </>
          )}
          <Text style={styles.explain}>{result.aciklama_tr}</Text>
        </View>
      )}
    </ScrollView>
  );
}