# Case Study — Loom
*A writing studio for novels*

Aggiornato il 27 novembre 2026

## 1. Informazioni generali

**Nome:** Loom  
**Categoria:** applicazione web per la scrittura e l'organizzazione di romanzi  
**URL:** https://loom-two-eosin.vercel.app/  
**Stato:** applicazione funzionante, utilizzata personalmente per pianificare romanzi.

Loom è un'applicazione sviluppata per organizzare il processo di scrittura di romanzi. Riunisce in un unico ambiente la gestione dei capitoli, la pianificazione narrativa, le schede dei personaggi, i luoghi, la ricerca e gli appunti.

Il progetto è nato dall'esigenza di avere uno strumento personale ispirato alle funzionalità di Scrivener, con salvataggio locale e senza dipendere da servizi cloud o abbonamenti.

## 2. Contesto e obiettivo iniziale

L'esigenza iniziale era poter visualizzare e organizzare un romanzo nella sua interezza prima e durante la scrittura.

Gli strumenti di scrittura tradizionali permettono di lavorare sui testi, ma non sempre offrono una visione d'insieme della struttura narrativa e degli elementi che compongono una storia.

L'idea era quindi creare uno strumento che permettesse di gestire contemporaneamente:

- struttura e gerarchia dei capitoli;
- pianificazione delle scene;
- scrittura in formato rich text;
- personaggi e relazioni;
- luoghi;
- materiale di ricerca;
- appunti e idee;
- mappe e collegamenti tra elementi narrativi.

Un requisito definito fin dall'inizio era il salvataggio locale: i progetti dovevano risiedere sul computer, senza account, database online o dipendenze da un servizio cloud.

## 3. Ideazione e progettazione

Il progetto è iniziato con una fase di brainstorming e definizione dei requisiti, prima della scrittura del codice.

Sono stati analizzati gli screenshot dell'interfaccia originale di Scrivener e discussi i principali elementi del suo funzionamento: Binder, Corkboard, Editor e Inspector.

Durante questa fase sono state definite alcune scelte funzionali e architetturali:

- applicazione web utilizzabile direttamente dal browser;
- editor rich text basato su TipTap;
- struttura gerarchica per organizzare i contenuti;
- nodi speciali per personaggi, luoghi e ricerca;
- possibilità di estendere il sistema con mappe e diagrammi;
- salvataggio dei progetti in cartelle locali.

L'utilizzo di Arc, browser basato su Chromium, ha permesso di adottare la File System Access API per accedere direttamente alle cartelle del computer.

In seguito alla fase di brainstorming è stato richiesto un brief completo destinato a un agente di sviluppo. Il documento comprendeva identità del prodotto, funzionalità, stack tecnologico, modello dei dati, struttura dell'interfaccia e fasi di sviluppo.

## 4. Identità visiva

La prima proposta estetica utilizzava una palette calda, ispirata alla carta e alle tonalità del cuoio. Questa direzione è stata successivamente rifiutata.

Dopo aver valutato diverse alternative, è stata scelta una direzione nordica e scandinava, denominata **Nordic Light**.

La palette comprende:

| Ruolo | Colore | Codice |
|---|---|---|
| Sfondo principale | Bianco lino | `#FAFAF7` |
| Pannelli laterali | Pietra chiara | `#EEEBE4` |
| Bordi | Nebbia | `#D8D4CC` |
| Testo primario | Nero morbido | `#1A1917` |
| Testo secondario | Grigio caldo | `#6B6560` |
| Accento primario | Bosco | `#3D4A3E` |
| Accento hover | Bosco chiaro | `#556356` |
| Accento azione | Ottone | `#A89070` |
| Corkboard | Lino grezzo | `#D4C5A9` |

La tipografia definita nel brief comprendeva Inter per l'interfaccia, Source Serif 4 per l'editor e JetBrains Mono per numeri e contatori.

Il sistema visivo includeva anche indicazioni su iconografia, bordi, ombre, transizioni, focus ring e micro-interazioni.

Durante lo sviluppo è stata successivamente richiesta una maggiore caratterizzazione grafica, senza modificare la direzione scandinava. Sono stati introdotti elementi materici come grana della carta, superfici che richiamano un foglio su una scrivania, card appuntate e dettagli in ottone.

## 5. Architettura e organizzazione dei contenuti

Loom utilizza una struttura gerarchica chiamata Binder, che organizza gli elementi di ogni progetto.

Le principali categorie sono:

- **Manuscript:** capitoli, sezioni e documenti del romanzo;
- **Characters:** schede dei personaggi;
- **Places:** schede dei luoghi;
- **Research:** materiale di ricerca;
- **Notes:** appunti e idee;
- **Maps:** mappe concettuali;
- **Trash:** elementi eliminati e recuperabili.

Il modello dei dati distingue il contenuto dei documenti dai relativi metadati. Titolo, synopsis, note, label e stato sono gestiti separatamente dal corpo del testo.

Questa struttura permette di utilizzare le stesse informazioni in viste differenti, ad esempio mostrando la synopsis sia nell'Inspector sia nelle card del Corkboard.

I progetti sono organizzati in cartelle locali contenenti `project.json` e file JSON distribuiti nelle rispettive directory. I contenuti dell'editor sono salvati nel formato strutturato di TipTap.

## 6. Funzionalità implementate

### Scrittura e organizzazione

- Editor rich text con TipTap.
- Formattazione del testo, titoli, elenchi e citazioni.
- Contatore parole per documento e progetto.
- Salvataggio automatico.
- Binder gerarchico con creazione, rinomina e spostamento dei nodi.
- Drag & drop per riordinare gli elementi.
- Corkboard con card modificabili e riordinabili.
- Split view tra bacheca ed editor.
- Inspector con synopsis, note e metadati.
- Composition mode a schermo intero.

### Personaggi, luoghi e ricerca

Le schede dei personaggi comprendono campi di base come nome, ruolo, età, aspetto, personalità e backstory.

È possibile aggiungere campi personalizzati, con etichetta e tipologia di contenuto, per adattare le schede a differenti generi narrativi.

Le schede dei luoghi includono descrizioni, informazioni aggiuntive e immagini.

La sezione Research permette di organizzare materiale e contenuti di riferimento.

### Notes e immagini

È stata introdotta una sezione dedicata agli appunti, con possibilità di inserire testo e immagini.

L'overview delle Notes utilizza una bacheca a card, con un funzionamento analogo a quello del Manuscript.

Le immagini possono essere inserite anche nei documenti e nei campi rich text. Le immagini vengono ridimensionate e incorporate nei dati JSON come data URI.

### Mappe

La fase dedicata alle mappe ha introdotto due funzionalità.

**Mappe concettuali:** lavagne in stile Milanote, con card di testo, immagini e riferimenti agli elementi del progetto. Le card possono essere collegate tra loro e riposizionate liberamente.

**Mappa dei luoghi:** visualizzazione dei luoghi del progetto su una superficie con segnaposti trascinabili. Ogni pin è collegato alla relativa scheda Place. È possibile utilizzare un'immagine come sfondo della mappa.

### Ricerca ed esportazione

- Ricerca globale di titoli, contenuti e synopsis.
- Risultati con snippet del testo corrispondente.
- Evidenziazione dei termini cercati.
- Elenco dei documenti modificati di recente.
- Esportazione del manoscritto in Markdown e HTML.
- Scorciatoie da tastiera per le operazioni principali.

## 7. Processo di sviluppo

Lo sviluppo è stato realizzato con il supporto di Qwen Code, utilizzato sia nella fase di progettazione sia durante l'implementazione.

Il processo non si è limitato alla generazione iniziale del codice: è stato organizzato in fasi successive, con verifiche e aggiornamenti del progetto a ogni passaggio.

Il workspace iniziale comprendeva tre documenti:

- `DESIGN.md`: identità visiva, interfaccia e specifiche del prodotto;
- `PLAN.md`: fasi di sviluppo, stato delle funzionalità e decisioni progettuali;
- `AGENTS.md`: indicazioni operative, struttura del codice e convenzioni di sviluppo.

Le fasi iniziali hanno riguardato lo scheletro dell'applicazione, la persistenza locale, il Binder, l'editor, l'Inspector, il Corkboard e le schede speciali.

Il lavoro è poi proseguito attraverso ulteriori cicli di sviluppo:

- aggiunta di immagini e campi personalizzati;
- introduzione della sezione Notes;
- aggiornamento dell'interfaccia;
- implementazione della composition mode;
- esportazione Markdown e HTML;
- ricerca globale e scorciatoie;
- realizzazione delle mappe concettuali e della mappa dei luoghi;
- rifiniture relative alla navigazione e all'usabilità.

Le richieste di modifica sono state formulate e verificate progressivamente. Tra gli esempi, l'aggiunta della possibilità di personalizzare le schede dei personaggi, la modifica della visualizzazione delle Notes e l'introduzione di conferme per le operazioni distruttive.

## 8. Verifica e stato del progetto

Durante lo sviluppo sono stati utilizzati controlli di type checking, build di produzione e smoke test.

I test sono stati progressivamente ampliati per verificare le funzionalità implementate, tra cui:

- persistenza e ricaricamento dei progetti;
- salvataggio automatico;
- spostamento e ripristino degli elementi;
- funzionamento delle mappe;
- gestione delle immagini;
- campi personalizzati;
- ricerca ed esportazione.

Nell'ultimo riepilogo di sviluppo disponibile, l'agente riportava 86 smoke check superati e una build pulita.

Loom è utilizzabile per organizzare e pianificare romanzi. Non è stato documentato un test completo su un manoscritto finito.

## 9. Stack tecnologico

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Zustand
- TipTap 2
- dnd-kit
- Lucide React
- File System Access API
- JSON per la struttura e i contenuti dei progetti
- Vercel per la pubblicazione

## 10. Limitazioni

- La persistenza tramite File System Access API richiede un browser basato su Chromium.
- Non è presente una sincronizzazione integrata tra dispositivi.
- Il backup dei progetti è a carico dell'utente.
- Non è stato documentato un utilizzo su un romanzo completo.
- La virtualizzazione del Binder per gestire strutture molto grandi è rimasta subordinata alle necessità effettive.

## 11. Stato

Loom è un progetto funzionante, sviluppato attraverso più fasi di progettazione, implementazione e revisione.

L'applicazione viene utilizzata personalmente per pianificare romanzi e organizzare materiali narrativi.