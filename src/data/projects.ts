import type { Lang } from './ui';
type T = Record<Lang, string>;

export interface Project {
  slug: string;
  num: string;
  title: string;
  field: T;
  idea: T;
  period?: T;
  status: T;
}

/** Facts come from case-studies/*.md and 05-project-specific-direction.md. */
export const projects: Project[] = [
  {
    slug: 'vault', num: '01', title: 'The Vault',
    field: { en: 'Personal Finance · Product Design · Digital Development', it: 'Finanza personale · Product design · Sviluppo digitale' },
    idea: { en: 'Making personal finance more understandable, intentional and accessible through a tool designed around everyday use.', it: "Rendere la finanza personale più comprensibile, consapevole e accessibile, con uno strumento pensato per l'uso quotidiano." },
    period: { en: '1–3 November 2026', it: '1–3 novembre 2026' },
    status: { en: 'In daily use since November 2026', it: 'In uso quotidiano da novembre 2026' },
  },
  {
    slug: 'garden', num: '02', title: 'The Garden',
    field: { en: 'Personal Knowledge Management · Knowledge Architecture · AI-Assisted Development', it: 'Gestione personale della conoscenza · Architettura dell’informazione · Sviluppo assistito da AI' },
    idea: { en: 'Exploring how information can become connected knowledge.', it: 'Esplorare come l’informazione possa diventare conoscenza connessa.' },
    period: { en: '31 October – 11 November 2026', it: '31 ottobre – 11 novembre 2026' },
    status: { en: 'Working application · development paused by choice on 11 November 2026', it: 'Applicazione funzionante · sviluppo interrotto per scelta l’11 novembre 2026' },
  },
  {
    slug: 'loom', num: '03', title: 'Loom',
    field: { en: 'Writing Environment · Product Design · Local-First Software', it: 'Ambiente di scrittura · Product design · Software local-first' },
    idea: { en: 'Creating a focused digital environment for thinking, planning and writing.', it: 'Creare un ambiente digitale per pensare, pianificare e scrivere.' },
    status: { en: 'Working application · used personally to plan novels', it: 'Applicazione funzionante · usata personalmente per pianificare romanzi' },
  },
  {
    slug: 'glow', num: '04', title: 'Glow Beauty Studio',
    field: { en: 'Commercial Website · Digital Presence · Customer Experience', it: 'Sito commerciale · Presenza digitale · Customer experience' },
    idea: { en: 'Helping a local beauty business move beyond social-media-based discovery and appointment management.', it: 'Aiutare un’attività beauty locale a superare scoperta e prenotazioni gestite solo via social.' },
    period: { en: 'April – September 2026', it: 'Aprile – settembre 2026' },
    status: { en: 'Live since September 2026', it: 'Online da settembre 2026' },
  },
];
