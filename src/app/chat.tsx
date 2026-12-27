import { useRef, useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { chatReply, type ChatMsg } from '@/lib/ai';
import { Axolotl } from '@/components/axolotl';
import { useUiLang } from '@/data/uiLang';
import { t } from '@/i18n/strings';
import { colors, radius, shadow, useThemeName, useThemedStyles } from '@/constants/theme';

const PET = 'Lotl';

export default function Chat() {
  useThemeName();
  const ui = useUiLang();
  const styles = useThemedStyles(() => ({
    header: { paddingTop: 56, paddingHorizontal: 20, paddingBottom: 12, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 12 },
    avatarBox: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center' as const, justifyContent: 'center' as const, overflow: 'hidden' as const },
    brand: { fontSize: 11, fontWeight: '900' as const, color: colors.primary, letterSpacing: 2 },
    name: { fontSize: 20, fontWeight: '800' as const, color: colors.text },
    sub: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
    bubble: { maxWidth: '82%' as const, padding: 12, borderRadius: radius.md },
    userBubble: { alignSelf: 'flex-end' as const, backgroundColor: colors.primary, borderBottomRightRadius: 4 },
    aiBubble: { alignSelf: 'flex-start' as const, backgroundColor: colors.surface, borderBottomLeftRadius: 4, borderWidth: 1, borderColor: colors.border, ...shadow },
    userText: { color: colors.onPrimary, fontSize: 15, lineHeight: 21 },
    aiText: { color: colors.text, fontSize: 15, lineHeight: 21 },
    typing: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8, paddingHorizontal: 20, paddingBottom: 6 },
    typingText: { color: colors.textMuted, fontSize: 13 },
    inputRow: { flexDirection: 'row' as const, alignItems: 'flex-end' as const, gap: 10, padding: 12, paddingBottom: 100, backgroundColor: colors.surface, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, borderTopWidth: 1, borderColor: colors.border },
    input: { flex: 1, maxHeight: 120, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 10, fontSize: 16, color: colors.text, backgroundColor: colors.input },
    send: { backgroundColor: colors.primary, paddingHorizontal: 16, paddingVertical: 12, borderRadius: radius.md },
    sendText: { color: colors.onPrimary, fontWeight: '800' as const },
  }));

  const [messages, setMessages] = useState<ChatMsg[]>([{ role: 'model', text: t(ui, 'chatHello') }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const listRef = useRef<FlatList<ChatMsg>>(null);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    const next: ChatMsg[] = [...messages, { role: 'user', text }];
    setMessages(next);
    setInput('');
    setLoading(true);
    try {
      const reply = await chatReply(next);
      setMessages((m) => [...m, { role: 'model', text: reply || '...' }]);
    } catch (e: any) {
      setMessages((m) => [...m, { role: 'model', text: `${t(ui, 'errGeneric')} ${e?.message ?? ''}`.trim() }]);
    } finally {
      setLoading(false);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <View style={styles.avatarBox}>
          <Axolotl size={44} />
        </View>
        <View>
          <Text style={styles.brand}>Lingoli</Text>
          <Text style={styles.name}>{PET}</Text>
          <Text style={styles.sub}>{t(ui, 'chatSub')}</Text>
        </View>
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(_, i) => String(i)}
        contentContainerStyle={{ padding: 16, gap: 10 }}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.role === 'user' ? styles.userBubble : styles.aiBubble]}>
            <Text style={item.role === 'user' ? styles.userText : styles.aiText}>{item.text}</Text>
          </View>
        )}
      />

      {loading && (
        <View style={styles.typing}>
          <ActivityIndicator color={colors.accent} />
          <Text style={styles.typingText}>{t(ui, 'chatTyping')}</Text>
        </View>
      )}

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder={t(ui, 'chatPlaceholder')}
          placeholderTextColor={colors.textMuted}
          multiline
        />
        <Pressable style={[styles.send, (!input.trim() || loading) && { opacity: 0.5 }]} onPress={send} disabled={!input.trim() || loading}>
          <Text style={styles.sendText}>{t(ui, 'send')}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}