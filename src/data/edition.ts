import type { Lang } from './ui';
import { experiences, skillLabel } from './beyond';
import { projects } from './projects';
import { aboutRows } from './about';
import { closing } from './closing';

/* Section 07 — The Personal Edition. Content only; every fact is read from the other data files, which come from context/*.md.
   What is decided here is the mapping between a visitor's choice and what the edition shows. Those links are a reading
   of the documents (source noted next to each), not a statement Alice has made. Nothing here is written in her voice:
   the only sentences of hers are the ones already in closing.ts. */
type L<T> = Record<Lang, T>;

/** The three central interests named in context/personal-context.md §7 (Fashion, Culture, Technology). */
export type Lens = { id: string; word: L<string>; project: string; exp: string; skills: string[] };
export const lenses: Lens[] = [
  { id: 'fashion', word: { en: 'Fashion', it: 'Moda' }, project: 'glow', exp: 'hugo', skills: ['customers', 'content', 'communication'] },
  { id: 'culture', word: { en: 'Culture', it: 'Cultura' }, project: 'loom', exp: 'radio', skills: ['communication', 'content', 'english'] },
  { id: 'technology', word: { en: 'Technology', it: 'Tecnologia' }, project: 'vault', exp: 'lumina', skills: ['aidev', 'product', 'uxui'] },
];

/** Direction 3: the four words of her documented approach (personal-context.md §1: context, people, business, then details; learns by making). */
export type Start = { id: string; word: L<string>; kind: 'exp' | 'project'; ref: string; fact: number };
export const starts: Start[] = [
  { id: 'context', word: { en: 'Context', it: 'Contesto' }, kind: 'exp', ref: 'lumina', fact: 2 },
  { id: 'people', word: { en: 'People', it: 'Persone' }, kind: 'exp', ref: 'hugo', fact: 0 },
  { id: 'business', word: { en: 'Business', it: 'Business' }, kind: 'project', ref: 'glow', fact: 0 },
  { id: 'making', word: { en: 'Making', it: 'Fare' }, kind: 'project', ref: 'vault', fact: 0 },
];

export const exp = (id: string) => experiences.find((e) => e.id === id)!;
export const project = (slug: string) => projects.find((p) => p.slug === slug)!;
export const skill = skillLabel;
export const facts = (lang: Lang) => ({ studying: aboutRows[0].text[lang], based: aboutRows[2].text[lang], way: aboutRows[3].text[lang] });
export const sentence = (lang: Lang, i = 0) => closing[lang][i] ?? '';
export { experiences, projects };

/* ───────────── Concept 1, second round: three other ways to divide the cover ─────────────
   Every line below restates a fact from context/premessa.md, personal-context.md or other-experiences.md. */
export type Item = { id: string; title: L<string>; period: L<string>; line: L<string>; years: number[] };
const y = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
export const items: Item[] = [
  { id: 'vault', title: { en: 'The Vault', it: 'The Vault' }, period: { en: 'Nov 2026 – now', it: 'Nov 2026 – oggi' }, years: [2026],
    line: { en: 'A personal finance app, local-first, in daily use.', it: 'Un’app di finanza personale, local-first, in uso quotidiano.' } },
  { id: 'garden', title: { en: 'The Garden', it: 'The Garden' }, period: { en: 'Oct – Nov 2026', it: 'Ott – nov 2026' }, years: [2026],
    line: { en: 'A second brain with AI-assisted organisation and research. Working; paused by choice.', it: 'Un second brain con organizzazione e ricerca assistite da AI. Funzionante; fermo per scelta.' } },
  { id: 'loom', title: { en: 'Loom', it: 'Loom' }, period: { en: 'In use', it: 'In uso' }, years: [],
    line: { en: 'A writing studio for planning novels, used for her own.', it: 'Uno studio di scrittura per pianificare romanzi, usato per i suoi.' } },
  { id: 'glow', title: { en: 'Glow Beauty Studio', it: 'Glow Beauty Studio' }, period: { en: 'Apr – Sep 2026', it: 'Apr – set 2026' }, years: [2026],
    line: { en: 'Website and online booking for a real beauty business. Live since September 2026.', it: 'Sito e prenotazioni online per un’attività beauty reale. Online da settembre 2026.' } },
  { id: 'column', title: { en: 'The Column Studio', it: 'The Column Studio' }, period: { en: 'In development', it: 'In sviluppo' }, years: [],
    line: { en: 'A tool for writing and preparing articles for publication. Still a placeholder.', it: 'Uno strumento per scrivere e preparare articoli da pubblicare. Per ora un placeholder.' } },
  { id: 'rabbit', title: { en: 'The Rabbit Hole', it: 'The Rabbit Hole' }, period: { en: 'On Substack', it: 'Su Substack' }, years: [],
    line: { en: 'Her personal magazine. The visual identity is done.', it: 'La sua rivista personale. L’identità visiva è già fatta.' } },
  { id: 'radio', title: { en: 'H-FARM Radio', it: 'H-FARM Radio' }, period: { en: 'Oct 2025 – now', it: 'Ott 2025 – oggi' }, years: [2025, 2026],
    line: { en: 'Host and graphic designer: interviews in Italian and English, live and recorded.', it: 'Host e graphic designer: interviste in italiano e inglese, dal vivo e registrate.' } },
  { id: 'lumina', title: { en: 'Lumina Consultancy', it: 'Lumina Consultancy' }, period: { en: '2026', it: '2026' }, years: [2026],
    line: { en: 'Marketing department at H-FARM College, joined from about 150 candidates.', it: 'Reparto marketing di H-FARM College, entrata tra circa 150 candidati.' } },
  { id: 'hugo', title: { en: 'HUGO BOSS', it: 'HUGO BOSS' }, period: { en: 'Oct 2026 – now', it: 'Ott 2026 – oggi' }, years: [2026],
    line: { en: 'Sales associate at the Noventa di Piave outlet.', it: 'Addetta alle vendite all’outlet di Noventa di Piave.' } },
  { id: 'mag', title: { en: 'School magazine', it: 'Rivista scolastica' }, period: { en: '2023 – 2024', it: '2023 – 2024' }, years: y(2023, 2024),
    line: { en: 'Led the student journalists, organised the articles, did the layout.', it: 'Guida del team di giornalisti, organizzazione degli articoli, impaginazione.' } },
  { id: 'tutor', title: { en: 'Private tutoring', it: 'Ripetizioni' }, period: { en: 'Sep 2024 – now', it: 'Set 2024 – oggi' }, years: y(2024, 2026),
    line: { en: 'Individual support for middle- and high-school students.', it: 'Supporto individuale a studenti di medie e superiori.' } },
  { id: 'hosp', title: { en: 'Restaurant service', it: 'Servizio di sala' }, period: { en: 'Summer 2024', it: 'Estate 2024' }, years: [2024],
    line: { en: 'Lo Spoldo, then Caviar&Bull in Malta.', it: 'Lo Spoldo, poi Caviar&Bull a Malta.' } },
  { id: 'diploma', title: { en: 'Diploma', it: 'Diploma' }, period: { en: '2025', it: '2025' }, years: [2025],
    line: { en: 'International Relations for Marketing, ITET A. Bassi, Lodi.', it: 'Relazioni Internazionali per il Marketing, ITET A. Bassi, Lodi.' } },
];
export const item = (id: string) => items.find((i) => i.id === id)!;

/** Proposal B — what she does. The six areas are the list in premessa.md §2. Which items belong to which area was decided by Alice (2026-12-03);
    the line on each row restates a documented fact about that item, in that area. Where the documents say nothing specific, the item's own line is used. */
export type Verb = { id: string; word: L<string>; sub: L<string>; rows: { id: string; line?: L<string> }[] };
export const verbs: Verb[] = [
  { id: 'build', word: { en: 'Build', it: 'Costruire' }, sub: { en: 'digital tools', it: 'strumenti digitali' }, rows: [{ id: 'vault' }, { id: 'garden' }, { id: 'glow' }, { id: 'loom' }, { id: 'column' }] },
  { id: 'write', word: { en: 'Write', it: 'Scrivere' }, sub: { en: 'and edit', it: 'e curare' }, rows: [
    { id: 'rabbit' }, { id: 'loom' }, { id: 'column' },
    { id: 'mag', line: { en: 'Led the student journalists and organised the articles.', it: 'Guida del team di giornalisti e organizzazione degli articoli.' } }] },
  { id: 'communicate', word: { en: 'Talk', it: 'Parlare' }, sub: { en: 'and make content', it: 'e fare contenuti' }, rows: [
    { id: 'radio' },
    { id: 'lumina', line: { en: 'Recommendations for Instagram and LinkedIn, after analysing existing profiles.', it: 'Indicazioni per Instagram e LinkedIn, dopo l’analisi dei profili esistenti.' } },
    { id: 'mag', line: { en: 'Coordinated a team of student journalists.', it: 'Coordinamento di un gruppo di studenti giornalisti.' } }] },
  { id: 'research', word: { en: 'Research', it: 'Ricercare' }, sub: { en: 'and analyse', it: 'e analizzare' }, rows: [
    { id: 'lumina', line: { en: 'Analysis of existing social media profiles.', it: 'Analisi di profili social esistenti.' } },
    { id: 'garden', line: { en: 'AI-assisted organisation and research of what you capture.', it: 'Organizzazione e ricerca assistite da AI su ciò che si cattura.' } },
    { id: 'rabbit' },
    { id: 'column', line: { en: 'Grew out of what The Garden taught.', it: 'Nato da ciò che ha insegnato The Garden.' } },
    { id: 'radio', line: { en: 'Preparing the questions for each interview.', it: 'Preparazione delle domande per ogni intervista.' } }] },
  { id: 'design', word: { en: 'Design', it: 'Design' }, sub: { en: 'and make graphics', it: 'e fare grafica' }, rows: [
    { id: 'vault', line: { en: 'Design work done before the features.', it: 'Il lavoro di design è venuto prima delle funzionalità.' } },
    { id: 'radio', line: { en: 'Graphics for Instagram and YouTube.', it: 'Grafiche per Instagram e YouTube.' } },
    { id: 'lumina', line: { en: 'Graphic materials within the project’s visual identity.', it: 'Materiali grafici nel rispetto dell’identità visiva del progetto.' } },
    { id: 'glow' }, { id: 'column' },
    { id: 'rabbit', line: { en: 'Her personal magazine. The visual identity is done.', it: 'La sua rivista personale. L’identità visiva è già fatta.' } }] },
  { id: 'experiment', word: { en: 'Experiment', it: 'Sperimentare' }, sub: { en: 'with AI', it: 'con l’AI' }, rows: [
    { id: 'garden', line: { en: 'AI calls, free models through OpenRouter, a bot.', it: 'Chiamate AI, modelli gratuiti via OpenRouter, un bot.' } },
    { id: 'lumina', line: { en: 'AI tools to speed up content production.', it: 'Strumenti di AI per velocizzare la produzione di contenuti.' } },
    { id: 'column', line: { en: 'Grew out of The Garden, with a narrower scope.', it: 'Nato da The Garden, con un ambito più ristretto.' } },
    { id: 'glow', line: { en: 'The booking system was first custom-built, then replaced by an existing service.', it: 'Il sistema di prenotazione, prima fatto su misura, è poi stato sostituito da un servizio esistente.' } }] },
];

/** Proposal C — back issues. An item belongs to an issue if its dates touch that year. Loom, The Rabbit Hole and The Column Studio have no dates in the documents, so they sit out. */
export const issues = [
  { id: '2024', label: '2023–24', years: [2023, 2024] },
  { id: '2025', label: '2025', years: [2025] },
  { id: '2026', label: '2026', years: [2026] },
];
