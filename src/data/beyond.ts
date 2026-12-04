import type { Lang } from './ui';

/* Section 04 — Beyond the Projects. Facts come only from context/other-experiences.md and context/personal-context.md.
   The Lodi internship is left out on purpose. Skill ↔ experience links are a reading of those documents and need Alice's confirmation.
   Italian is a working draft written alongside the English, not a literal translation. */
type L<T> = Record<Lang, T>;
export type Experience = { id: string; word: L<string>; org: L<string>; role: L<string>; period: L<string>; facts: L<string[]>; skills: string[] };

export const experiences: Experience[] = [
  { id: 'radio', word: { en: 'Host', it: 'Host' }, org: { en: 'H-FARM Radio · H-FARM College', it: 'H-FARM Radio · H-FARM College' },
    role: { en: 'Host and graphic designer', it: 'Conduttrice e graphic designer' }, period: { en: 'Oct 2025 – now', it: 'Ott 2025 – oggi' },
    facts: {
      en: ['Interviews with guests from different industries, in Italian and English.', 'Podcast recordings and live interviews in front of large audiences.', 'Graphics for Instagram and YouTube.'],
      it: ['Interviste a ospiti di settori diversi, in italiano e in inglese.', 'Registrazioni di podcast e interviste dal vivo davanti a un grande pubblico.', 'Grafiche per Instagram e YouTube.'] },
    skills: ['communication', 'content', 'italian', 'english'] },
  { id: 'lumina', word: { en: 'Campaign', it: 'Campagna' }, org: { en: 'Lumina Consultancy · H-FARM College', it: 'Lumina Consultancy · H-FARM College' },
    role: { en: 'Marketing department', it: 'Reparto marketing' }, period: { en: '2026', it: '2026' },
    facts: {
      en: ['Selected from about 150 candidates with a launch campaign for a fictional HUGO BOSS footwear product, presented to the selection panel.', 'Graphic materials within the project’s visual identity.', 'Analysis of social profiles and recommendations for Instagram and LinkedIn, using AI tools to speed up content production.'],
      it: ['Selezionata tra circa 150 candidati con una campagna di lancio per una scarpa HUGO BOSS fittizia, presentata alla commissione.', 'Materiali grafici nel rispetto dell’identità visiva del progetto.', 'Analisi dei profili social e raccomandazioni per Instagram e LinkedIn, con strumenti di AI per velocizzare la produzione di contenuti.'] },
    skills: ['communication', 'content'] },
  { id: 'hugo', word: { en: 'Store', it: 'Store' }, org: { en: 'HUGO BOSS · Noventa di Piave Outlet', it: 'HUGO BOSS · Outlet di Noventa di Piave' },
    role: { en: 'Sales associate', it: 'Addetta alle vendite' }, period: { en: 'Oct 2026 – now', it: 'Ott 2026 – oggi' },
    facts: {
      en: ['Supporting customers through the whole purchase, with product information and personal assistance.', 'Contributing to stock management and daily store operations.', 'Keeping up customer relationships.'],
      it: ['Assistenza ai clienti lungo tutto l’acquisto, con informazioni sui prodotti e consulenza personalizzata.', 'Contributo alla gestione delle scorte e alle attività quotidiane del negozio.', 'Cura delle relazioni con i clienti.'] },
    skills: ['customers', 'communication'] },
  { id: 'mag', word: { en: 'Magazine', it: 'Rivista' }, org: { en: 'School magazine · secondary school', it: 'Giornalino scolastico · scuola superiore' },
    role: { en: 'Led the student journalists', it: 'Coordinava gli studenti giornalisti' }, period: { en: '2023 – 2024', it: '2023 – 2024' },
    facts: {
      en: ['Coordinated the team of student journalists.', 'Organised articles and editorial contributions.', 'Worked on page layout and graphic design.'],
      it: ['Coordinamento del gruppo di studenti giornalisti.', 'Organizzazione di articoli e contributi redazionali.', 'Impaginazione e grafica.'] },
    skills: ['coordination', 'content', 'communication'] },
  { id: 'tutor', word: { en: 'Tutor', it: 'Tutor' }, org: { en: 'Private tutoring · independent', it: 'Ripetizioni · attività indipendente' },
    role: { en: 'Academic support', it: 'Supporto allo studio' }, period: { en: 'Sep 2024 – now', it: 'Set 2024 – oggi' },
    facts: {
      en: ['Individual support for middle- and high-school students.', 'Learning materials prepared for each student.', 'Following each student’s progress.'],
      it: ['Supporto individuale a studenti di scuole medie e superiori.', 'Materiali didattici preparati per ogni studente.', 'Monitoraggio dei progressi di ciascuno.'] },
    skills: ['communication'] },
  { id: 'hosp', word: { en: 'Service', it: 'Sala' }, org: { en: 'Lo Spoldo · Caviar&Bull, Malta', it: 'Lo Spoldo · Caviar&Bull, Malta' },
    role: { en: 'Waitress · assistant waitress', it: 'Cameriera · aiuto cameriera' }, period: { en: 'Summer 2024', it: 'Estate 2024' },
    facts: {
      en: ['Restaurant service at Lo Spoldo, June to September 2024.', 'Restaurant service at Caviar&Bull in Malta, August 2024.'],
      it: ['Servizio di sala al Lo Spoldo, da giugno a settembre 2024.', 'Servizio di sala al Caviar&Bull a Malta, ad agosto 2024.'] },
    skills: ['customers'] },
];

export type Skill = { id: string; label: L<string>; note?: L<string> };
export const skillGroups: { name: L<string>; items: Skill[] }[] = [
  { name: { en: 'Communication & coordination', it: 'Comunicazione e coordinamento' }, items: [
    { id: 'communication', label: { en: 'Communication', it: 'Comunicazione' } },
    { id: 'content', label: { en: 'Content creation', it: 'Creazione di contenuti' } },
    { id: 'coordination', label: { en: 'Project coordination', it: 'Coordinamento di progetto' } },
    { id: 'customers', label: { en: 'Customer relations', it: 'Relazioni con i clienti' } } ] },
  { name: { en: 'Product & digital', it: 'Prodotto e digitale' }, items: [
    { id: 'product', label: { en: 'Product thinking', it: 'Product thinking' } },
    { id: 'uxui', label: { en: 'UX/UI design', it: 'UX/UI design' } },
    { id: 'planning', label: { en: 'Digital project planning', it: 'Pianificazione di progetti digitali' } },
    { id: 'aidev', label: { en: 'AI-assisted development', it: 'Sviluppo assistito da AI' } } ] },
  { name: { en: 'Tools', it: 'Strumenti' }, items: ['Claude', 'ChatGPT', 'Claude Code', 'Claude Design', 'Notion', 'Canva', 'Figma'].map((n) => ({ id: n.toLowerCase().replace(/\s/g, ''), label: { en: n, it: n } })) },
  { name: { en: 'Languages', it: 'Lingue' }, items: [
    { id: 'italian', label: { en: 'Italian', it: 'Italiano' }, note: { en: 'native', it: 'madrelingua' } },
    { id: 'english', label: { en: 'English', it: 'Inglese' }, note: { en: 'fluent', it: 'fluente' } },
    { id: 'spanish', label: { en: 'Spanish', it: 'Spagnolo' }, note: { en: 'basic', it: 'base' } },
    { id: 'german', label: { en: 'German', it: 'Tedesco' }, note: { en: 'school level', it: 'livello scolastico' } },
    { id: 'french', label: { en: 'French', it: 'Francese' }, note: { en: 'school level', it: 'livello scolastico' } } ] },
];
export const skillLabel = (id: string, lang: Lang) => skillGroups.flatMap((g) => g.items).find((s) => s.id === id)!.label[lang];
