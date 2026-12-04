# Case study — The Garden

## 1. Informazioni generali

**Nome:** The Garden  
**Tipologia:** applicazione personale per la gestione e l'organizzazione della conoscenza  
**Periodo di sviluppo:** 31 ottobre – 11 novembre 2026  
**Stato:** applicazione funzionante; sviluppo interrotto l'11 novembre 2026  
**Repository:** https://github.com/alicegiustivi/digital-garden

**Ruolo e attività**
- Product direction e creative direction.
- Definizione della specifica di prodotto e delle funzionalità.
- Definizione dell'architettura informativa e delle regole di gestione dei contenuti.
- Progettazione dell'interfaccia e del sistema visivo.
- Coordinamento dello sviluppo attraverso agenti AI.
- Valutazione e approvazione delle proposte e delle implementazioni.

Le decisioni contenute nella specifica di prodotto sono state definite da me. Gli agenti AI hanno contribuito alla proposta e alla scrittura del codice.

## 2. Contesto e obiettivo

The Garden nasce dopo aver sperimentato diversi strumenti per la gestione della conoscenza e delle note, tra cui Obsidian, Notion, Capacities, Anytype e Tana.

Durante queste esperienze, una parte consistente del tempo veniva dedicata alla configurazione e all'organizzazione del sistema, anziché alla raccolta e all'utilizzo dei contenuti.

L'obiettivo era sviluppare un ambiente personale che riunisse diverse attività:
- Raccolta di contenuti da fonti differenti.
- Organizzazione di concetti, persone e informazioni.
- Collegamento tra elementi.
- Annotazioni e riflessioni personali.
- Ricerca all'interno dei contenuti archiviati.
- Supporto AI per l'arricchimento e il recupero delle informazioni.

La prima versione della specifica prevedeva quattro tipologie principali di contenuto. Durante lo sviluppo il modello è stato ampliato, includendo ulteriori tipologie, funzionalità di scrittura e strumenti di visualizzazione.

## 3. Progettazione e documentazione

Il lavoro è iniziato il 31 ottobre 2026 con la preparazione della documentazione, prima della scrittura del codice applicativo.

Il repository contiene:
- Glossario dei termini e delle entità del sistema.
- Documentazione delle decisioni di prodotto.
- Documentazione di ricerca.
- Specifica funzionale.
- Documentazione dell'architettura e del modello dei dati.

Il glossario definisce il significato dei principali elementi del sistema, distinguendo ad esempio:
- **Thought:** contenuto scritto dall'utente, destinato a raccogliere riflessioni, osservazioni, domande e intuizioni.
- **AI Note:** contenuto generato dall'intelligenza artificiale, conservato separatamente dal testo originale.
- **Suggestion:** proposta dell'AI che richiede approvazione prima di essere applicata.
- **Private:** contrassegno per i contenuti che non possono essere letti dai ruoli AI.

Le decisioni di prodotto sono state registrate in documenti dedicati, con motivazioni e modifiche successive.

## 4. Architettura dei contenuti e provenienza

Una delle regole centrali del sistema riguarda la provenienza delle informazioni.

Ogni contenuto conserva un'indicazione della propria origine:
- Source: contenuto proveniente da una fonte esterna.
- AI: contenuto generato dall'intelligenza artificiale.
- Owner: contenuto scritto dall'utente.

La provenienza viene registrata a livello di singolo elemento, campo, tag, collegamento e blocco di testo.

Per i contenuti generati dall'AI vengono registrati anche il ruolo, il modello e la data.

I contenuti generati dall'intelligenza artificiale vengono conservati separatamente da quelli scritti dall'utente. L'approvazione di una proposta non ne modifica la provenienza.

### Contenuti privati

Gli elementi contrassegnati come Private non possono essere letti dai ruoli AI. Il sistema esclude questi contenuti anche dalla costruzione degli input inviati ai servizi esterni.

### Evoluzione delle regole AI

Nella versione iniziale, le proposte dell'AI richiedevano l'approvazione dell'utente prima di essere applicate.

Una decisione successiva ha introdotto due eccezioni: alcuni collegamenti di tipo `related` e `authored by` possono essere applicati direttamente dall'Archivist. Queste operazioni mantengono un contrassegno AI e possono essere annullate.

L'applicazione può inoltre consultare informazioni pubbliche attraverso Wikipedia, Wikidata e Open Library quando richiesto. Per queste ricerche viene inviato soltanto un titolo.

## 5. Funzionalità implementate

### Capture

Il sistema permette di acquisire contenuti da Mac e smartphone.

La raccolta da telefono avviene attraverso un bot Telegram:
1. L'utente invia un messaggio al bot.
2. Il bot riceve il contenuto.
3. I dati vengono trasferiti attraverso Google Drive.
4. L'applicazione sul Mac recupera e registra il materiale.

Il sistema gestisce anche messaggi multipli, commenti associati a contenuti inoltrati e album fotografici.

Ogni acquisizione viene identificata attraverso il numero del messaggio Telegram, evitando la registrazione duplicata dello stesso contenuto.

### Archivist

L'Archivist è il componente AI dedicato all'elaborazione dei contenuti acquisiti.

Può:
- Leggere i materiali raccolti.
- Proporre tag.
- Identificare persone.
- Proporre collegamenti tra elementi.
- Applicare direttamente alcuni tipi di collegamento, mantenendo la relativa indicazione di origine AI.

### Researcher

Il Researcher permette di interrogare i contenuti archiviati.

Le risposte vengono costruite utilizzando le informazioni presenti nel sistema e includono riferimenti ai contenuti consultati.

### Overview

La schermata Overview presenta una rappresentazione generale dei contenuti.

I concetti vengono visualizzati come isole, con dimensioni proporzionali al numero di collegamenti. È presente anche una sezione dedicata agli elementi non ancora collegati.

### Map

La vista Map permette di esplorare visivamente i collegamenti tra gli elementi.

### Timeline

La Timeline organizza i contenuti in base alla loro collocazione temporale.

### This Week

La sezione This Week raccoglie una vista dei contenuti relativi alla settimana.

### Concept desk

Il Concept desk è uno spazio dedicato alla consultazione e all'esplorazione dei singoli concetti.

### Backup ed esportazione

Il sistema prevede:
- Backup giornaliero cifrato su Google Drive.
- Esportazione leggibile dei contenuti.

## 6. Interfaccia e identità visiva

L'interfaccia utilizza il concetto di *Issue*, richiamando la struttura di una rivista personale.

La schermata principale presenta la dicitura "This week in your Garden" e un sistema di numerazione degli issue.

Le caratteristiche visive implementate comprendono:
- Una palette cromatica associata alle diverse tipologie di contenuto.
- Colori specifici per i tag.
- Simboli per identificare contenuti provenienti dall'AI o da fonti esterne.
- Modalità chiara e scura.
- Rappresentazione dei concetti attraverso elementi grafici di dimensioni variabili.

La provenienza dei contenuti non viene identificata attraverso il colore, ma attraverso simboli dedicati.

La rappresentazione dei concetti come isole nella Overview è stata implementata nell'applicazione, non è rimasta soltanto un prototipo.

## 7. Acquisizione da smartphone: implementazione

Il sistema di acquisizione tramite Telegram ha richiesto la risoluzione di diversi problemi operativi.

**Consegna dei messaggi**

Inizialmente Telegram non riusciva a consegnare alcuni messaggi perché l'indirizzo web di Google utilizzato dal sistema effettuava un redirect interpretato come errore. La soluzione adottata è stata sostituire il meccanismo di consegna con un controllo periodico di Telegram, eseguito ogni minuto.

**Sincronizzazione delle fotografie**

Alcune immagini su Google Drive non erano ancora disponibili quando il Mac tentava di leggerle. È stato introdotto un meccanismo di attesa e nuovi tentativi di recupero.

**Messaggi e album**

Un commento inviato prima dell'arrivo del relativo contenuto inoltrato poteva essere ricevuto come messaggio separato. Anche gli album fotografici potevano arrivare come più messaggi. Il bot trattiene temporaneamente i messaggi e li ricompone prima di elaborarli.

**Duplicazione delle acquisizioni**

I controlli periodici potevano provocare la registrazione ripetuta dello stesso contenuto. L'identificazione attraverso il numero del messaggio consente di riconoscere le acquisizioni già elaborate.

## 8. Modelli AI

L'applicazione utilizza due modelli NVIDIA gratuiti attraverso OpenRouter.

Il repository contiene un ramo di test dedicato ai modelli gratuiti (`prototype/free-models-test`), con script e risultati delle prove.

Durante i test è stato riscontrato che un limite di 700 token non era sufficiente per completare alcune risposte. Il limite è stato successivamente aumentato a 6.000 token.

## 9. Processo di sviluppo

La prima fase del progetto è stata dedicata alla definizione del sistema e alla documentazione.

Il primo commit, datato 31 ottobre 2026, contiene documenti e istruzioni, senza codice applicativo.

Il codice dell'applicazione è stato introdotto il 6 novembre 2026. Lo sviluppo si è concluso con l'ultimo commit dell'11 novembre 2026.

L'applicazione è stata quindi sviluppata nell'arco di sei giorni.

Durante questo periodo il progetto è stato ampliato rispetto alla specifica iniziale. Sono state aggiunte nuove tipologie di contenuto, viste, funzionalità di scrittura e strumenti di consultazione.

### Iterazioni e modifiche

Il repository documenta diverse fasi di revisione:
- Tre passaggi principali di revisione dell'interfaccia, oltre alle successive rifiniture.
- Tre modifiche alla palette cromatica delle tipologie.
- Tre revisioni del layout della pagina dedicata alle tipologie.
- Diverse iterazioni sulle descrizioni generate dall'Archivist per persone e concetti.
- Un'operazione di revert.

Le modifiche non hanno riguardato soltanto la rifinitura dell'interfaccia. Durante lo sviluppo sono state introdotte nuove funzionalità e ampliato il perimetro del prodotto.

## 10. Dimensioni del progetto

Al momento dell'ultimo aggiornamento del repository, i dati riportati erano:

| Elemento | Quantità |
|---|---:|
| Issue complessive | 84 |
| Issue chiuse | 72 |
| Issue aperte | 12 |
| Decision record | 10 |
| Termini nel glossario | 38 |
| File di test | 31 |
| Migrazioni database | 19 |

Le 12 issue ancora aperte riguardavano prevalentemente funzionalità legate alla scrittura, tra cui Pieces e Projects.

## 11. Stack tecnologico

- **Applicazione:** React, TypeScript.
- **Runtime:** Node.js.
- **Database:** SQLite.
- **Acquisizione da smartphone:** Telegram Bot.
- **Automazione del bot:** Google Apps Script.
- **Archiviazione, acquisizione e backup:** Google Drive.
- **Intelligenza artificiale:** modelli NVIDIA gratuiti attraverso OpenRouter.
- **Repository e documentazione:** GitHub.

## 12. Stato del progetto

L'ultimo commit disponibile risale all'11 novembre 2026.

L'applicazione è funzionante nella versione corrispondente a quel commit, come verificato direttamente.

Lo sviluppo è stato interrotto dopo sei giorni di lavoro. La decisione è stata presa dopo un periodo di continue revisioni e modifiche a dettagli dell'interfaccia e del funzionamento, che richiedevano tempo senza portare a un livello di soddisfazione ritenuto sufficiente.

Il progetto non è stato lasciato in uno stato incompleto o non funzionante: l'applicazione era operativa al momento dell'interruzione dello sviluppo.

La repository è pubblica e, secondo la verifica effettuata, non contiene informazioni private né chiavi riservate.