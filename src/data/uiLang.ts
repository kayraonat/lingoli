import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type UiLang = 'tr' | 'en' | 'es';
export const UI_LANGS: UiLang[] = ['tr', 'en', 'es'];
export const UI_LANG_LABEL: Record<UiLang, string> = { tr: 'Türkçe', en: 'English', es: 'Español' };

const KEY = 'ui_lang_v1';
let current: UiLang = 'tr';
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((l) => l());

export async function initUiLang() {
  const raw = await AsyncStorage.getItem(KEY);
  if (raw === 'tr' || raw === 'en' || raw === 'es') {
    current = raw;
    notify();
  }
}

export function setUiLang(l: UiLang) {
  current = l;
  AsyncStorage.setItem(KEY, l);
  notify();
}

export function useUiLang(): UiLang {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => current,
    () => current
  );
}