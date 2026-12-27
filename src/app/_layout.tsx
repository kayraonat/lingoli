import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { DarkTheme, DefaultTheme, ThemeProvider, Tabs, router, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { Ionicons } from '@expo/vector-icons';

import Splash  from '../components/splash';
import { colors, radius, shadow, useThemeName } from '@/constants/theme';
import { initPrefs } from '@/data/prefs';
import { initUiLang, useUiLang } from '@/data/uiLang';
import { t } from '@/i18n/strings';

SplashScreen.preventAutoHideAsync();

const TAB_ROUTES = [
  { name: 'index', href: '/', key: 'practice', icon: 'book-outline' },
  { name: 'words', href: '/words', key: 'words', icon: 'albums-outline' },
  { name: 'chat', href: '/chat', key: 'chat', icon: 'chatbubbles-outline' },
  { name: 'account', href: '/account', key: 'account', icon: 'person-circle-outline' },
] as const;

type IconName = keyof typeof Ionicons.glyphMap;

function CustomTabBar({ onPlus }: { onPlus: () => void }) {
  const pathname = usePathname();
  const ui = useUiLang();
  const items = [TAB_ROUTES[0], TAB_ROUTES[1], 'PLUS', TAB_ROUTES[2], TAB_ROUTES[3]] as const;

  return (
    <View style={styles.barWrap}>
      <View style={styles.bar}>
        {items.map((item) => {
          if (item === 'PLUS') {
            return (
              <Pressable key="plus" onPress={onPlus} style={styles.plusWrap}>
                <View style={styles.plus}>
                  <Ionicons name="add" size={30} color={colors.onPrimary} />
                </View>
              </Pressable>
            );
          }
          const focused = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
          const color = focused ? colors.primary : colors.textMuted;
          return (
            <Pressable key={item.name} onPress={() => router.navigate(item.href as any)} style={styles.tab}>
              <Ionicons name={item.icon as IconName} size={24} color={color} />
              <Text style={[styles.tabLabel, { color }]}>{t(ui, item.key)}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function QuickMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ui = useUiLang();
  const anim = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      Animated.spring(anim, { toValue: 1, friction: 7, tension: 80, useNativeDriver: true }).start();
    } else {
      Animated.timing(anim, { toValue: 0, duration: 160, useNativeDriver: true }).start(() => setMounted(false));
    }
  }, [open]);

  if (!mounted) return null;

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [60, 0] });
  const go = (path: '/words' | '/chat') => {
    onClose();
    router.navigate(path);
  };

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View style={[StyleSheet.absoluteFill, styles.overlay, { opacity: anim }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>

      <Animated.View style={[styles.menu, { opacity: anim, transform: [{ translateY }] }]}>
        <Text style={styles.menuTitle}>{t(ui, 'menuTitle')}</Text>

        <Pressable style={styles.menuItem} onPress={() => go('/words')}>
          <View style={[styles.menuIcon, { backgroundColor: colors.primary }]}>
            <Ionicons name="create-outline" size={22} color={colors.onPrimary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.menuItemTitle}>{t(ui, 'addWord')}</Text>
            <Text style={styles.menuItemSub}>{t(ui, 'addWordSub')}</Text>
          </View>
        </Pressable>

        <Pressable style={styles.menuItem} onPress={() => go('/chat')}>
          <View style={[styles.menuIcon, { backgroundColor: colors.accent }]}>
            <Ionicons name="sparkles-outline" size={22} color={colors.onPrimary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.menuItemTitle}>{t(ui, 'chatStart')}</Text>
            <Text style={styles.menuItemSub}>{t(ui, 'chatStartSub')}</Text>
          </View>
        </Pressable>
      </Animated.View>
    </View>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const themeName = useThemeName();
  const ui = useUiLang();
  const [menuOpen, setMenuOpen] = useState(false);
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    initPrefs();
    initUiLang();
  }, []);

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <View key={`${themeName}-${ui}`} style={{ flex: 1, backgroundColor: colors.bg }}>
        <Tabs
          tabBar={() => <CustomTabBar onPlus={() => setMenuOpen(true)} />}
          screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}
        >
          <Tabs.Screen name="index" />
          <Tabs.Screen name="words" />
          <Tabs.Screen name="chat" />
          <Tabs.Screen name="account" />
        </Tabs>
        <QuickMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
        {!splashDone && <Splash onDone={() => setSplashDone(true)} />}
      </View>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  barWrap: { backgroundColor: colors.bg, paddingHorizontal: 12, paddingBottom: 12 },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    height: 78,
    paddingBottom: 12,
    paddingTop: 8,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow,
  },
  tab: { flex: 1, alignItems: 'center', gap: 2 },
  tabLabel: { fontSize: 11, fontWeight: '700' },
  plusWrap: { flex: 1, alignItems: 'center', marginTop: -30 },
  plus: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.primary,
    borderWidth: 4,
    borderColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlay: { backgroundColor: 'rgba(0,0,0,0.5)' },
  menu: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 110,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    gap: 14,
    ...shadow,
  },
  menuTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 10, borderRadius: radius.md, backgroundColor: colors.bg },
  menuIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  menuItemTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  menuItemSub: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
});