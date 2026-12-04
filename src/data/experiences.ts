/* Section 04 content. Facts come only from context/other-experiences.md and context/personal-context.md; the Lodi internship is left out on purpose.
   Skill ↔ experience links are a reading of those documents and need Alice's confirmation. */
export type Exp = { id: string; word: string; org: string; role: string; period: string; facts: string[]; skills: string[]; note?: string };
export const exps: Exp[] = [
  { id: 'radio', word: 'Host', org: 'H-FARM Radio · H-FARM College', role: 'Host and graphic designer', period: 'Oct 2025 – now',
    facts: ['Interviews with guests from different industries, in Italian and English.', 'Podcast recordings and live interviews in front of large audiences.', 'Graphics for Instagram and YouTube.'],
    skills: ['Communication', 'Content creation', 'Italian', 'English'] },
  { id: 'lumina', word: 'Campaign', org: 'Lumina Consultancy · H-FARM College', role: 'Marketing department', period: '2026',
    facts: ['Selected from about 150 candidates with a launch campaign for a fictional HUGO BOSS footwear product, presented to the selection panel.', 'Graphic materials within the project’s visual identity.', 'Analysis of social profiles and recommendations for Instagram and LinkedIn, using AI tools to speed up content production.'],
    skills: ['Communication', 'Content creation'] },
  { id: 'hugo', word: 'Store', org: 'HUGO BOSS · Noventa di Piave Outlet', role: 'Sales associate', period: 'Oct 2026 – now',
    facts: ['Supporting customers through the whole purchase, with product information and personal assistance.', 'Contributing to stock management and daily store operations.', 'Keeping up customer relationships.'],
    skills: ['Customer relations', 'Communication'] },
  { id: 'mag', word: 'Magazine', org: 'School magazine · secondary school', role: 'Led the student journalists', period: '2023 – 2024',
    facts: ['Coordinated the team of student journalists.', 'Organised articles and editorial contributions.', 'Worked on page layout and graphic design.'],
    skills: ['Project coordination', 'Content creation', 'Communication'] },
  { id: 'tutor', word: 'Tutor', org: 'Private tutoring · independent', role: 'Academic support', period: 'Sep 2024 – now',
    facts: ['Individual support for middle- and high-school students.', 'Learning materials prepared for each student.', 'Following each student’s progress.'],
    skills: ['Communication'] },
  { id: 'hosp', word: 'Service', org: 'Lo Spoldo · Caviar&Bull, Malta', role: 'Waitress · assistant waitress', period: 'Summer 2024',
    facts: ['Restaurant service at Lo Spoldo, June to September 2024.', 'Restaurant service at Caviar&Bull in Malta, August 2024.'],
    skills: ['Customer relations'] },
];
export const groups: { name: string; items: [string, string?][] }[] = [
  { name: 'Communication & coordination', items: [['Communication'], ['Content creation'], ['Project coordination'], ['Customer relations']] },
  { name: 'Product & digital', items: [['Product thinking'], ['UX/UI design'], ['Digital project planning'], ['AI-assisted development']] },
  { name: 'Tools', items: [['Claude'], ['ChatGPT'], ['Claude Code'], ['Claude Design'], ['Notion'], ['Canva'], ['Figma']] },
  { name: 'Languages', items: [['Italian', 'native'], ['English', 'fluent'], ['Spanish', 'basic'], ['German', 'school level'], ['French', 'school level']] },
];
export const skills = groups.flatMap((g) => g.items);
export const label = (s: [string, string?]) => (s[1] ? `${s[0]} · ${s[1]}` : s[0]);
