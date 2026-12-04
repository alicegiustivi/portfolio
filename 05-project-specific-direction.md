# Project-Specific Creative Directions
## Alice Giustivi — Electric Editorial

**Purpose:** Provide project-specific creative direction for the four portfolio case studies.

**Reference:** Read this document together with the Visual Identity System, Homepage Architecture, Case Study Architecture and the individual project context documents.

**Important:** These are creative directions, not predefined layouts or implementation specifications. Claude Code should use them as starting points for exploration, making independent design decisions that best communicate each project's character.

The four projects should feel distinct. Avoid forcing them into identical visual compositions or storytelling patterns.

---

## 01. The Vault
### Personal Finance · Product Design · Digital Development

**Core idea:** Making personal finance more understandable, intentional and accessible through a tool designed around everyday use.

### What should emerge

The Vault is a personal finance PWA conceived and developed to manage money, track spending, set budgets and monitor financial goals.

Alice contributed to product conception, creative direction and AI-assisted development. The project is particularly relevant because it combines product thinking, interface design, technical implementation and practical problem-solving.

The case study should communicate:
- The reasoning behind the product and its features.
- The relationship between financial information and usability.
- The decisions involved in designing a useful everyday tool.
- The technical choices behind local-first data management and optional synchronization.
- The experience of building and actually using a product.

### Visual opportunities

Explore the relationship between financial systems and editorial composition.

Potential directions:
- Data as a visual language.
- Charts, numbers and financial information used as graphic elements.
- Structured layouts and modular compositions.
- Contrasts between complexity and simplicity.
- Visual representations of product logic and data flows.

The interface itself is important evidence and can be shown extensively within this case study.

### Important context

- Built with React, TypeScript and Vite.
- PWA with IndexedDB and Dexie.
- Optional encrypted synchronization through GitHub Gist.
- AES-256-GCM encryption and PBKDF2 key derivation.
- Deployed on Vercel.
- Includes budgets, goals, recurring transactions, analytics, calendar, alerts and CSV export.
- No bank integrations: transactions are entered manually.
- Alice uses the application in her everyday life and synchronizes it between iPhone and Mac.
- A previous test report documented 560 passing tests across 33 test files.

### What to avoid

Do not present The Vault as a fintech company, a commercial banking product or a fully automated financial platform.

Its value lies in product thinking, practical utility, thoughtful design and the decisions behind its implementation.

---

## 02. The Garden
### Personal Knowledge Management · Knowledge Architecture · AI-Assisted Development

**Core idea:** Exploring how information can become connected knowledge.

### What should emerge

The Garden was conceived as a personal knowledge management system and digital second brain.

The project explored how to capture, organize, connect and retrieve information through a structured knowledge environment.

Alice developed the concept, information architecture and product direction, using AI-assisted development to explore the implementation.

The case study should communicate:
- The problem of fragmented information.
- The ambition to build a connected knowledge environment.
- The relationship between information architecture and thinking.
- The exploration of AI as an assistant for organizing and researching knowledge.
- The complexity of designing a system with several interconnected components.
- The experience of iterating on a product and eventually deciding to pause its development.

### Visual opportunities

This project offers considerable freedom for conceptual and experimental art direction.

Potential directions:
- Networks and interconnected nodes.
- Knowledge maps and conceptual relationships.
- Information layers.
- Timelines and structures.
- Connections between apparently unrelated ideas.
- Visual metaphors for memory, research and discovery.

The visual language should express a system that evolves through connections rather than a static archive.

### Important context

- Developed over approximately six days.
- Built with React, TypeScript, Node.js and SQLite.
- Integrated Telegram Bot, Google Apps Script, Google Drive and OpenRouter.
- Included an AI Archivist, Researcher, concept exploration, maps and timelines.
- The repository contained 84 issues, 72 closed and 12 open, alongside 10 decision records and 31 test files.
- Alice eventually paused the project after repeated iterations and dissatisfaction with its direction.
- The application was functioning at its last recorded commit, but Alice no longer uses it.

### What to avoid

Do not describe The Garden as a broken or abandoned application.

The interesting story is the exploration, the ambition, the complexity of the system and the decision to stop iterating when the direction no longer felt right.

Do not imply that every planned feature was completed or validated.

---

## 03. Loom
### Writing Environment · Product Design · Local-First Software

**Core idea:** Creating a focused digital environment for thinking, planning and writing.

### What should emerge

Loom is a writing and project-planning environment inspired by the organizational possibilities of tools such as Scrivener.

The project began with product planning and a clear understanding of how the environment should work before implementation.

Its defining characteristic is a local-first approach: no account, no cloud dependency and no mandatory synchronization. Projects are stored in folders on the user's computer.

The case study should communicate:
- How the original writing and planning problem was interpreted.
- The importance of the Binder, Corkboard, Editor and Inspector.
- The relationship between information organization and creative work.
- The decisions behind a local-first product architecture.
- The translation of a conceptual workflow into a functional interface.

### Visual opportunities

Explore the relationship between editorial design, writing and spatial organization.

Potential directions:
- Typography as a central design element.
- Paper-inspired structures and digital workspaces.
- Editorial layouts and writing compositions.
- Hierarchies, outlines and content organization.
- Visual representations of the relationship between planning and writing.

The interface should play an important role in this case study.

### Important context

- Built with React 18, TypeScript and Vite.
- Uses Tailwind CSS, Zustand, TipTap and dnd-kit.
- Uses the File System Access API for local project storage.
- Projects are stored as JSON files.
- No login, cloud account or automatic device synchronization.
- Chromium-based browsers are required for the intended file-system workflow.
- Backup remains the user's responsibility.
- 86 smoke checks were reported as passing, with a clean production build.
- Visual direction includes Nordic Light, Inter for the interface, Source Serif 4 for the editor and JetBrains Mono for counters.

### What to avoid

Do not turn Loom into a generic productivity dashboard.

Its identity is rooted in the writing experience, the organization of ideas and the relationship between structure and creative freedom.

---

## 04. Glow Beauty Studio
### Commercial Website · Digital Presence · Customer Experience

**Core idea:** Helping a local beauty business move beyond social-media-based discovery and appointment management through a more structured digital presence.

### What should emerge

Glow Beauty Studio was Alice's first project for a real commercial activity.

The business previously relied heavily on Instagram for visibility and direct messages for appointment management.

Alice contributed to product and creative direction, website design and AI-assisted implementation.

The case study should communicate:
- The initial business context.
- The opportunity to improve digital presence and customer access.
- The decisions involved in designing the website experience.
- The challenge of implementing a custom booking solution.
- The decision to move to Fresha after instability during real-world testing.
- The relationship between the website, booking experience and measurable business outcomes.

The evolution of the booking solution is particularly important: it demonstrates practical problem-solving and the ability to reconsider an initial technical direction in favour of a more suitable solution.

### Visual opportunities

Explore the relationship between beauty, visual identity and digital experience.

Potential directions:
- Editorial beauty imagery.
- Visual identity and brand expression.
- Carefully composed website imagery.
- The customer journey from discovery to booking.
- A visual explanation of the transition from custom booking to Fresha.
- Business metrics presented as evidence of the website's contribution.

This case study should feel visually distinct from the software-oriented projects while remaining consistent with Electric Editorial.

### Important context

- Website: https://glowbeautystudio.it
- Production began in April 2026; the website went online in September 2026.
- Alice contributed to product and creative direction and AI-assisted implementation.
- Initial custom booking and login functionality proved unstable in real tests.
- The solution was replaced with Fresha by agreement with the business owner.
- The project involved Figma Make, Supabase, Cascade and Fresha.

Available data for September 14 – November 4, 2026:
- Approximately 37% of appointments were booked independently online.
- 45 of 56 online customers arrived through the website (approximately 80%).
- 33 of 71 new customers were acquired online (approximately 46%).
- Zero no-shows were recorded among online bookings during the measured period.

Google Business Profile data for the search query "estetista san martino in strada" recorded 102 appearances. This is a separate metric from website analytics.

The owner has observed that some customers who initially discover the business through the website subsequently book in person. This is an observation, not a verified attribution metric.

### What to avoid

Do not attribute all business growth to the website.

Keep website analytics, Google Business Profile data and the owner's observations clearly distinguished.

Do not hide the custom booking solution's limitations. The decision to replace it is an important part of the project's story.

---

## Final Creative Guidance

The four projects represent different dimensions of Alice's multidisciplinary approach:

- **The Vault:** product thinking, systems and everyday utility.
- **The Garden:** knowledge, connections and intellectual exploration.
- **Loom:** writing, organization and creative workflows.
- **Glow Beauty Studio:** brand experience, digital presence and practical business impact.

Use these distinctions to create four different editorial experiences.

Do not force visual uniformity. Do not invent content to fill a layout. Do not prioritize visual experimentation over accurate storytelling.

The strongest case study is the one whose visual language and narrative best express the actual nature of the project.

**Give each project its own personality. Keep the portfolio's identity unmistakable.**