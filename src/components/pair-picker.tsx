import { View, Text, Pressable } from 'react-native';
import { LANGS, LANG_LABEL, setSource, setTarget, swapPair, usePrefs, type Lang } from '@/data/prefs';
import { useUiLang } from '@/data/uiLang';
import { t } from '@/i18n/strings';
import { colors, radius, useThemedStyles } from '@/constants/theme';

function Seg({ value, onChange, styles }: { value: Lang; onChange: (l: Lang) => void; styles: any }) {
  return (
    <View style={styles.seg}>
      {LANGS.map((l) => (
        <Pressable key={l} onPress={() => onChange(l)} style={[styles.btn, value === l && styles.active]}>
          <Text style={[styles.txt, value === l && styles.activeTxt]}>{LANG_LABEL[l]}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function PairPicker() {
  const { source, target } = usePrefs();
  const ui = useUiLang();
  const styles = useThemedStyles(() => ({
    wrap: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 16, gap: 8, borderWidth: 1, borderColor: colors.border },
    label: { fontSize: 12, color: colors.textMuted, textTransform: 'uppercase' as const, letterSpacing: 0.6, fontWeight: '600' as const },
    seg: { flexDirection: 'row' as const, backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: 4 },
    btn: { flex: 1, paddingVertical: 8, borderRadius: radius.sm, alignItems: 'center' as const },
    active: { backgroundColor: colors.primary },
    txt: { color: colors.textMuted, fontWeight: '600' as const },
    activeTxt: { color: colors.onPrimary },
    swap: { alignSelf: 'center' as const, paddingVertical: 4 },
    swapText: { color: colors.primary, fontWeight: '700' as const },
  }));

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{t(ui, 'sourceLang')}</Text>
      <Seg value={source} onChange={setSource} styles={styles} />
      <Pressable style={styles.swap} onPress={swapPair}>
        <Text style={styles.swapText}>⇅ {t(ui, 'swap')}</Text>
      </Pressable>
      <Text style={styles.label}>{t(ui, 'targetLang')}</Text>
      <Seg value={target} onChange={setTarget} styles={styles} />
    </View>
  );
}