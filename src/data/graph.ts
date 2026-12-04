import type { Lang } from './ui';
type T = Record<Lang, string>;
export type Kind = 'project' | 'experience' | 'interest';
export type Pt = [number, number];

export interface GNode {
  id: string;
  kind: Kind;
  label: T;
  blurb?: T;
  slug?: string; // project page
  wide: Pt;      // position in the 1000×680 landscape layout
  tall: Pt;      // position in the 420×760 portrait layout
}

export const layouts = {
  wide: { w: 1000, h: 680 },
  tall: { w: 420, h: 760 },
} as const;

export const nodes: GNode[] = [
  // projects
  { id: 'vault', kind: 'project', slug: 'vault', label: { en: 'The Vault', it: 'The Vault' }, wide: [630,85], tall: [252,65],
    blurb: { en: 'Personal finance PWA, local-first, built to be used every day.', it: "PWA di finanza personale, local-first, pensata per l'uso quotidiano." } },
  { id: 'garden', kind: 'project', slug: 'garden', label: { en: 'The Garden', it: 'The Garden' }, wide: [110,85], tall: [85,65],
    blurb: { en: 'A personal knowledge system. Working; development paused by choice.', it: 'Un sistema personale di conoscenza. Funzionante; sviluppo interrotto per scelta.' } },
  { id: 'loom', kind: 'project', slug: 'loom', label: { en: 'Loom', it: 'Loom' }, wide: [370,150], tall: [168,130],
    blurb: { en: 'A local-first writing studio for planning novels.', it: 'Uno studio di scrittura local-first per pianificare romanzi.' } },
  { id: 'glow', kind: 'project', slug: 'glow', label: { en: 'Glow Beauty Studio', it: 'Glow Beauty Studio' }, wide: [890,150], tall: [335,130],
    blurb: { en: 'A website and booking path for a real beauty studio.', it: 'Un sito e un percorso di prenotazione per un centro estetico reale.' } },
  // experiences
  { id: 'radio', kind: 'experience', label: { en: 'H-FARM Radio', it: 'H-FARM Radio' }, wide: [315,650], tall: [135,690],
    blurb: { en: 'Host and graphic design · since October 2025.', it: 'Host e graphic design · da ottobre 2025.' } },
  { id: 'magazine', kind: 'experience', label: { en: 'School Magazine', it: 'Rivista scolastica' }, wide: [500,585], tall: [210,620],
    blurb: { en: 'Led the student journalists · 2023–2024.', it: 'Guida del team di giornalisti · 2023–2024.' } },
  { id: 'lumina', kind: 'experience', label: { en: 'Lumina', it: 'Lumina' }, wide: [870,585], tall: [360,620],
    blurb: { en: 'Marketing department, H-FARM College · 2026.', it: 'Dipartimento Marketing, H-FARM College · 2026.' } },
  // interests
  { id: 'technology', kind: 'interest', label: { en: 'technology', it: 'tecnologia' }, wide: [546,430], tall: [225,318] },
  { id: 'writing', kind: 'interest', label: { en: 'writing', it: 'scrittura' }, wide: [454,350], tall: [195,250] },
  { id: 'design', kind: 'interest', label: { en: 'design', it: 'design' }, wide: [637,270], tall: [254,386] },
  { id: 'culture', kind: 'interest', label: { en: 'culture', it: 'cultura' }, wide: [272,430], tall: [137,386] },
  { id: 'fashion', kind: 'interest', label: { en: 'fashion', it: 'moda' }, wide: [819,430], tall: [313,250] },
  { id: 'marketing', kind: 'interest', label: { en: 'marketing', it: 'marketing' }, wide: [910,270], tall: [342,318] },
  { id: 'retail', kind: 'experience', label: { en: 'HUGO BOSS', it: 'HUGO BOSS' }, wide: [685,650], tall: [285,690],
    blurb: { en: 'Sales associate, outlet store · since October 2026.', it: 'Sales associate, outlet · da ottobre 2026.' } },
  { id: 'tutoring', kind: 'experience', label: { en: 'Private tutoring', it: 'Ripetizioni' }, wide: [130,585], tall: [60,620],
    blurb: { en: 'Academic support for middle- and high-school students · since September 2024.', it: 'Supporto allo studio per studenti di medie e superiori · da settembre 2024.' } },
  { id: 'business', kind: 'interest', label: { en: 'business', it: 'business' }, wide: [728,350], tall: [283,454] },
  { id: 'psychology', kind: 'interest', label: { en: 'psychology', it: 'psicologia' }, wide: [90,270], tall: [78,250] },
  { id: 'sociology', kind: 'interest', label: { en: 'sociology', it: 'sociologia' }, wide: [181,350], tall: [107,318] },
  { id: 'history', kind: 'interest', label: { en: 'history', it: 'storia' }, wide: [363,270], tall: [166,454] },
];

/** DRAFT connections, inferred from the documentation. To be reviewed and rewritten with Alice. */
export const edges: [string, string][] = [
  ['vault', 'technology'], ['vault', 'design'], ['vault', 'business'],
  ['garden', 'technology'], ['garden', 'writing'], ['garden', 'culture'], ['garden', 'psychology'], ['garden', 'sociology'],
  ['loom', 'writing'], ['loom', 'technology'],
  ['glow', 'design'], ['glow', 'marketing'], ['glow', 'business'],
  ['radio', 'culture'], ['radio', 'design'],
  ['magazine', 'writing'], ['magazine', 'design'],
  ['lumina', 'marketing'],
  ['retail', 'fashion'], ['retail', 'business'],
  ['tutoring', 'psychology'],
  ['sociology', 'culture'], ['history', 'culture'],
];
