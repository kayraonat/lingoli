import { supabase } from '@/lib/supabase';
import type { Lang } from './prefs';

export type UserWord = {
  id: string;
  from: string;
  to: string;
  fromLang: Lang;
  toLang: Lang;
};

type Row = {
  id: string;
  from_text: string;
  to_text: string;
  from_lang: Lang;
  to_lang: Lang;
};

const fromRow = (r: Row): UserWord => ({
  id: r.id,
  from: r.from_text,
  to: r.to_text,
  fromLang: r.from_lang,
  toLang: r.to_lang,
});

export async function loadWords(): Promise<UserWord[]> {
  const { data, error } = await supabase
    .from('user_words')
    .select('*')
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return (data as Row[]).map(fromRow);
}

export async function addWord(word: Omit<UserWord, 'id'>): Promise<UserWord[]> {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) throw new Error('Kelime eklemek için giriş yap.');
  const { error } = await supabase.from('user_words').insert({
    user_id: u.user.id,
    from_text: word.from,
    to_text: word.to,
    from_lang: word.fromLang,
    to_lang: word.toLang,
  });
  if (error) throw new Error(error.message);
  return loadWords();
}

export async function removeWord(id: string): Promise<UserWord[]> {
  await supabase.from('user_words').delete().eq('id', id);
  return loadWords();
}