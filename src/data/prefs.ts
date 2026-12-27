import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Lang = 'tr' | 'en' | 'es';
export const LANGS: Lang[] = ['tr', 'en', 'es'];
export const LANG_LABEL: Record<Lang, string> = { tr: 'Türkçe', en: 'İngilizce', es: 'İspanyolca' };

export type Prefs = { source: Lang; target: Lang };

const KEY = 'lang_prefs_v1';
let current: Prefs = { source: 'tr', target: 'en' };
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((l) => l());

function persist() {
  AsyncStorage.setItem(KEY, JSON.stringify(current));
  notify();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export async function initPrefs() {
  const raw = await AsyncStorage.getItem(KEY);
  if (raw) {
    current = JSON.parse(raw) as Prefs;
    notify();
  }
}

// Kaynak ve hedef aynı olamaz; seçilen dil karşı taraftaysa iki taraf yer değiştirir.
export function setSource(l: Lang) {
  current = l === current.target ? { source: l, target: current.source } : { ...current, source: l };
  persist();
}

export function setTarget(l: Lang) {
  current = l === current.source ? { source: current.target, target: l } : { ...current, target: l };
  persist();
}

export function swapPair() {
  current = { source: current.target, target: current.source };
  persist();
}

export function usePrefs(): Prefs {
  return useSyncExternalStore(subscribe, () => current, () => current);
}