import type { Lang } from './ui';

/** Scenes for "A glimpse into my world": one per interest, in narrative order
    (surface → systems → making). The lines are DRAFTS in Alice's voice: written as open questions so they
    don't claim experience that isn't documented. To be rewritten by Alice. */
export const scenes: { id: string; line: Record<Lang, string> }[] = [
  { id: 'fashion',    line: { en: 'What does a brand say before it says anything?', it: 'Cosa dice un brand prima ancora di parlare?' } },
  { id: 'culture',    line: { en: 'Why do some ideas travel and others stay put?', it: 'Perché alcune idee viaggiano e altre restano ferme?' } },
  { id: 'marketing',  line: { en: 'How does attention turn into a choice?', it: "Come diventa una scelta l'attenzione?" } },
  { id: 'business',   line: { en: 'Behind every product, one question: who needs this?', it: "Dietro ogni prodotto, una domanda: a chi serve?" } },
  { id: 'design',     line: { en: 'Every interface is an argument about how people think.', it: 'Ogni interfaccia è una tesi su come pensano le persone.' } },
  { id: 'technology', line: { en: 'Tools change what we notice. Then we change the tools.', it: 'Gli strumenti cambiano ciò che notiamo. Poi cambiamo gli strumenti.' } },
  { id: 'writing',    line: { en: 'Sometimes you only know what you think once it is written.', it: 'A volte sai cosa pensi solo dopo averlo scritto.' } },
];
