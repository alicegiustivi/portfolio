import type { Lang } from './ui';

/* Section 06 — About & Contact.
   About: only facts documented in context/personal-context.md. The "way of working" row restates how her CV describes her approach.
   It is a factual line, not a reflection written for her. Italian is a working draft written alongside the English.
   Contact: the channels are Alice's to choose. Leave href as null to show a marked placeholder row; set a URL (or mailto:) to publish it. */
type L<T> = Record<Lang, T>;

export const aboutRows: { key: L<string>; text: L<string> }[] = [
  { key: { en: 'Studying', it: 'Studio' },
    text: { en: "Digital Management at H‑FARM College × Ca’ Foscari University of Venice. Second year.", it: 'Digital Management a H‑FARM College × Università Ca’ Foscari Venezia. Secondo anno.' } },
  { key: { en: 'Before', it: 'Prima' },
    text: { en: 'Diploma in International Relations for Marketing, ITET A. Bassi, Lodi. 2025.', it: 'Diploma in Relazioni Internazionali per il Marketing, ITET A. Bassi, Lodi. 2025.' } },
  { key: { en: 'Based in', it: 'Vivo tra' },
    text: { en: 'Venice and Milan.', it: 'Venezia e Milano.' } },
  { key: { en: 'Way of working', it: 'Modo di lavorare' },
    text: { en: 'Starts from the context, the people and the business behind a problem, then moves to the details. Learns best by making.', it: 'Parte dal contesto, dalle persone e dal business dietro a un problema, poi passa ai dettagli. Impara meglio facendo.' } },
];

export type Channel = { id: string; label: L<string>; href: string | null; shown: string | null };
export const channels: Channel[] = [
  { id: 'email', label: { en: 'Email', it: 'Email' }, href: 'mailto:alicegiustivi2006@gmail.com', shown: 'alicegiustivi2006@gmail.com' },
  { id: 'linkedin', label: { en: 'LinkedIn', it: 'LinkedIn' }, href: 'https://www.linkedin.com/in/alicegiustivi', shown: 'in/alicegiustivi' },
  { id: 'instagram', label: { en: 'Instagram', it: 'Instagram' }, href: 'https://www.instagram.com/alicegiustivi/', shown: '@alicegiustivi' },
  { id: 'github', label: { en: 'GitHub', it: 'GitHub' }, href: 'https://github.com/alicegiustivi', shown: 'alicegiustivi' },
];
