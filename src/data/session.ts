import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

let current: Session | null = null;
let ready = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

const setSession = (s: Session | null) => {
  current = s;
  ready = true;
  notify();
};

// Oturum bilgisini iste; 5 sn içinde dönmezse hazır say.
const timeout = setTimeout(() => {
  console.log('getSession zaman aşımı (5 sn)');
  if (!ready) {
    ready = true;
    notify();
  }
}, 5000);

supabase.auth
  .getSession()
  .then(({ data }) => {
    current = data.session;
  })
  .catch((e) => {
    console.log('getSession hatası:', e?.message ?? e);
  })
  .finally(() => {
    clearTimeout(timeout);
    if (!ready) {
      ready = true;
      notify();
    }
  });

supabase.auth.onAuthStateChange((_e, s) => {
  setSession(s);
});

export function useSession(): { session: Session | null; ready: boolean } {
  const [state, setState] = useState({ session: current, ready });

  useEffect(() => {
    const update = () => setState({ session: current, ready });
    listeners.add(update);
    update(); // abone olurken en güncel değeri al
    return () => {
      listeners.delete(update);
    };
  }, []);

  return state;
}

export async function signUp(email: string, password: string) {
  const { error } = await supabase.auth.signUp({ email, password });
  if (error) throw new Error(error.message);
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  if (data.session) setSession(data.session);
}

function loadGoogle() {
  try {
    const mod = require('@react-native-google-signin/google-signin');
    return mod.GoogleSignin;
  } catch {
    throw new Error('Google girişi bu sürümde kullanılamıyor. Uygulamayı yeniden derleyin.');
  }
}

function configureGoogle() {
  const GoogleSignin = loadGoogle();
  GoogleSignin.configure({
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    scopes: ['profile', 'email'],
  });
  return GoogleSignin;
}

export async function signInWithGoogle() {
  const GoogleSignin = configureGoogle();

  await GoogleSignin.hasPlayServices();
  const res = await GoogleSignin.signIn();
  if (res.type === 'cancelled') return;

  const idToken = res.data.idToken;
  if (!idToken) throw new Error('Google kimlik belirteci alınamadı.');

  const { data, error } = await supabase.auth.signInWithIdToken({
    provider: 'google',
    token: idToken,
  });
  if (error) throw new Error(error.message);
  if (data.session) setSession(data.session);
}

export async function signOut() {
  try {
    const GoogleSignin = configureGoogle();
    await GoogleSignin.signOut();
  } catch (e: any) {
    console.log('Google çıkış hatası:', e?.message ?? e);
  }
  await supabase.auth.signOut();
}