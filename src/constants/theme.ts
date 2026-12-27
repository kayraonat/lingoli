import { Platform, StyleSheet } from 'react-native';
import { useMemo, useSyncExternalStore } from 'react';

export type ThemeName = 'dark' | 'light';

const palettes = {
  dark: {
    bg: '#0b1020',
    surface: '#161d33',
    surfaceAlt: '#1f2842',
    input: '#1f2842',
    border: '#2a3557',
    text: '#eef1ff',
    textMuted: '#8b93b5',
    primary: '#6366f1',
    primaryDark: '#4f46e5',
    accent: '#a5b4fc',
    mint: '#34d399',
    success: '#34d399',
    successBg: '#12332a',
    danger: '#f87171',
    dangerBg: '#3b1d25',
    hint: '#a5b4fc',
    hintBg: '#1e2347',
    onPrimary: '#ffffff',
  },
  light: {
    bg: '#f5f6fb',
    surface: '#ffffff',
    surfaceAlt: '#eceef7',
    input: '#f0f2f8',
    border: '#dde1ee',
    text: '#161d33',
    textMuted: '#6b7394',
    primary: '#4f46e5',
    primaryDark: '#3730a3',
    accent: '#6366f1',
    mint: '#059669',
    success: '#15803d',
    successBg: '#dcfce7',
    danger: '#dc2626',
    dangerBg: '#fee2e2',
    hint: '#4338ca',
    hintBg: '#eef0ff',
    onPrimary: '#ffffff',
  },
};

let current: ThemeName = 'dark';
const listeners = new Set<() => void>();

export function setTheme(name: ThemeName) {
  current = name;
  listeners.forEach((l) => l());
}

export function getTheme(): ThemeName {
  return current;
}

export function useThemeName(): ThemeName {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    getTheme,
    getTheme
  );
}

export const colors = new Proxy({} as typeof palettes.dark, {
  get: (_t, key: string) => (palettes[current] as any)[key],
});

// Stilleri aktif temaya göre yeniden üretir; tema değişince renkler güncellenir.
export function useThemedStyles<T>(factory: () => T): T {
  const name = useThemeName();
  return useMemo(() => StyleSheet.create(factory() as any) as T, [name]);
}

export const radius = { sm: 10, md: 14, lg: 22 };

export const shadow = {
  shadowColor: '#000000',
  shadowOpacity: 0.3,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 6 },
  elevation: 3,
};

export const Spacing = { half: 2, one: 4, two: 8, three: 16, four: 24, five: 32, six: 64 };

export const Fonts = Platform.select({
  ios: { sans: 'system-ui', serif: 'ui-serif', rounded: 'ui-rounded', mono: 'ui-monospace' },
  default: { sans: 'normal', serif: 'serif', rounded: 'normal', mono: 'monospace' },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
}) ?? { sans: 'normal', serif: 'serif', rounded: 'normal', mono: 'monospace' };