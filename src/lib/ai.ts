import type { Lang } from '@/data/prefs';

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_KEY ?? '';
const MODEL = 'gemini-3.5-flash-lite';

const LANG_NAME: Record<Lang, string> = { tr: 'Turkish', en: 'English', es: 'Spanish' };

export type Result = {
  dogru: boolean;
  hata_turu: string;
  aciklama_tr: string;
  duzeltilmis_cumle: string;
};

export type Hint = { word: string; translation: string };
export type Generated = { source_text: string; hints: Hint[] };
export type ChatMsg = { role: 'user' | 'model'; text: string };

const URL = (m: string) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${API_KEY}`;

async function fetchWithRetry(url: string, init: RequestInit, retries = 3): Promise<Response> {
  for (let i = 0; i < retries; i++) {
    const res = await fetch(url, init);
    if (res.status !== 503 || i === retries - 1) return res;
    await new Promise((r) => setTimeout(r, 2000 * (i + 1)));
  }
  throw new Error('Yeniden deneme başarısız.');
}

async function post(body: object, json = false): Promise<string> {
  if (!API_KEY) throw new Error('API anahtarı bulunamadı.');
  const res = await fetchWithRetry(URL(MODEL), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...body,
      generationConfig: {
        temperature: 0.3,
        ...(json ? { responseMimeType: 'application/json' } : {}),
      },
    }),
  });
  if (!res.ok) throw new Error(`API hatası: ${res.status}`);
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
}

// Kullanıcının verdiği çeviriyi, kaynak cümleye göre hedef dilde kontrol eder.
export async function checkAnswer(
  sourceText: string,
  answer: string,
  source: Lang,
  target: Lang
): Promise<Result> {
  const prompt = `You are a language teacher. The learner reads a sentence in ${LANG_NAME[source]} and writes it in ${LANG_NAME[target]}.
Original sentence (${LANG_NAME[source]}): "${sourceText}"
Learner's answer (${LANG_NAME[target]}): "${answer}"

Evaluate the answer. Reply ONLY with JSON, no markdown:
{"dogru": boolean, "hata_turu": "zaman | kelime_secimi | gramer | yazim | yok", "aciklama_tr": "short explanation in Turkish", "duzeltilmis_cumle": "corrected answer in ${LANG_NAME[target]}"}`;
  const raw = await post({ contents: [{ parts: [{ text: prompt }] }] }, true);
  return JSON.parse(raw) as Result;
}

// Kaynak dilde bir cümle üretir. Kullanıcının kelimeleri varsa tercihen kullanılır,
// avoid listesindeki önceki cümlelere benzer cümle üretilmez.
export async function generateSentence(
  source: Lang,
  target: Lang,
  words: { from: string; to: string }[],
  avoid: string[] = []
): Promise<Generated> {
  const list = words.map((w) => `${w.from} (${w.to})`).join(', ');
  const wordPart = list
    ? `If it fits naturally, try to use one or more of these words: ${list}. The word before the parentheses is in ${LANG_NAME[source]}, the one inside is in ${LANG_NAME[target]}.`
    : '';
  const avoidPart = avoid.length
    ? `Do NOT repeat or closely resemble any of these previous sentences: ${avoid.map((a) => `"${a}"`).join(', ')}. Choose a different topic.`
    : '';
  const prompt = `You are a language teacher. Create ONE simple, natural sentence in ${LANG_NAME[source]} for a beginner. Vary the topic (daily life, travel, work, food, feelings, hobbies, etc.).
${wordPart}
${avoidPart}
For "hints", list the ${LANG_NAME[source]} words you used that are in the list above (or key words), with their ${LANG_NAME[target]} meaning.

Reply ONLY with JSON, no markdown:
{"source_text": "the sentence in ${LANG_NAME[source]}", "hints": [{"word": "${LANG_NAME[source]} word", "translation": "${LANG_NAME[target]} meaning"}]}`;
  const raw = await post({ contents: [{ parts: [{ text: prompt }] }] }, true);
  return JSON.parse(raw) as Generated;
}

export async function chatReply(history: ChatMsg[]): Promise<string> {
  const system =
    'You are a friendly language tutor for Turkish speakers learning English and Spanish. ' +
    'Reply mainly in Turkish, keep answers short, and give examples in the target language when helpful.';
  return post({
    systemInstruction: { parts: [{ text: system }] },
    contents: history.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
  });
}