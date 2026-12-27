import type { Lang } from './prefs';

export type Sentence = Record<Lang, string> & { id: number };

export const SENTENCES: Sentence[] = [
  {
    id: 1,
    tr: 'Ben bilgisayarımı satın almadan önce uzun süre para biriktirmiştim.',
    en: 'Before I bought my computer, I had saved money for a long time.',
    es: 'Antes de comprar mi computadora, había ahorrado dinero durante mucho tiempo.',
  },
  {
    id: 2,
    tr: 'Her sabah erken kalkıp kahvaltımı yaparım.',
    en: 'Every morning I wake up early and make my breakfast.',
    es: 'Cada mañana me despierto temprano y preparo mi desayuno.',
  },
  {
    id: 3,
    tr: 'Dün akşam arkadaşlarımla sinemaya gittik.',
    en: 'Last night we went to the cinema with my friends.',
    es: 'Anoche fuimos al cine con mis amigos.',
  },
];