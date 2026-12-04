# Case study — Vault

## 1. Informazioni generali

**Nome:** Vault  
**Tipologia:** applicazione web per la gestione delle finanze personali  
**Periodo di sviluppo:** 1–3 novembre 2026  
**Stato:** in uso quotidiano da novembre 2026  
**Live:** https://vault-phi-rose.vercel.app/

**Ruolo e attività**
- Product direction e creative direction.
- Definizione delle funzionalità e dei requisiti.
- Progettazione dell'interfaccia e del sistema visivo.
- Sviluppo con il supporto di agenti AI.

**Gestione dei dati**
- Archiviazione locale sul dispositivo.
- Inserimento manuale delle entrate e delle uscite.
- Esportazione e backup dei dati.
- Sincronizzazione opzionale e cifrata tra i dispositivi.

## 2. Contesto e obiettivo

Vault nasce dal desiderio di realizzare un'applicazione personale per gestire le proprie finanze e le entrate derivanti dal primo lavoro.

Le principali esigenze individuate durante la progettazione riguardavano:
- Gestione di categorie e budget.
- Visualizzazione dei dati attraverso grafici.
- Gestione delle entrate e delle uscite ricorrenti.
- Consultazione della situazione finanziaria complessiva.
- Personalizzazione delle soglie di avviso.
- Un'interfaccia che non utilizzi messaggi giudicanti quando un budget viene superato.

L'estetica e la presentazione dei dati hanno avuto un ruolo centrale nella definizione del prodotto.

## 3. Progettazione del prodotto

Prima dello sviluppo dell'applicazione sono stati preparati tre documenti:
- **Product specification:** descrizione del prodotto, delle funzionalità e dei requisiti.
- **Data model:** struttura e relazioni tra le entità e i dati.
- **Design system:** sistema visivo, componenti e regole dell'interfaccia.

La specifica di prodotto è stata aggiornata durante lo sviluppo, con modifiche datate 2 e 3 novembre 2026. Tra le decisioni registrate:
- Gli avvisi sono disponibili esclusivamente all'interno dell'applicazione.
- Ogni categoria può avere una propria soglia di avviso.
- Gli obiettivi di risparmio non possono essere sovra-allocati.

Sono stati inoltre preparati brief scritti per le singole schermate e un documento contenente le regole operative per gli agenti AI.

## 4. Identità visiva e interfaccia

La progettazione visiva è stata sviluppata in Claude Design, procedendo schermata per schermata attraverso istruzioni e riferimenti specifici. Le interfacce sono state iterate prima della relativa implementazione.

Il repository contiene:
- Design system.
- Design tokens.
- Brief delle schermate.
- Documentazione di coerenza visiva.

### Sistema visivo

**Palette**
- Background principale: `#F4F2ED`.
- Testo principale: `#1B1A19`.
- Accento principale: iris violet `#5B45D6`.
- Verde per le entrate: `#23674A`.
- Arancione per gli avvisi: `#9A4410`.
- Sfondo degli avvisi: `#FCEBDD`.
- Otto colori pastello per le categorie.
- Otto colori più intensi per gli obiettivi.
- Tema scuro: `#1C1B20`.

Non è previsto un colore rosso o un colore di errore tra i design token.

**Tipografia**
- System font stack, con SF Pro e Inter come fallback.
- Cifre tabulari.
- Wordmark in minuscolo, con peso semibold.
- I valori numerici principali utilizzano dimensioni di 104px e 62px, con peso 300.

**Forma e spaziatura**
- Card con border radius di 24px.
- Pannelli con border radius di 28px.
- Sheet con border radius di 32px.
- Sistema di spaziatura basato su multipli di 4px.
- Ombre morbide a due livelli.

**Marchio**
Il simbolo è composto da due archi concentrici, con tratto da 2px su una griglia di 24px.

**Grafici**
I grafici sono realizzati direttamente in SVG, senza utilizzare librerie dedicate.

## 5. Funzionalità implementate

### Overview
- Riepilogo della situazione finanziaria.
- Patrimonio complessivo.
- Importi risparmiati.
- Informazioni sulle disponibilità e sulle prospettive finanziarie.

### Accounts
- Gestione dei conti.
- Visualizzazione dei saldi.
- Indicazione delle componenti incluse nel totale di ciascun conto.

### Transactions
- Inserimento di entrate e uscite.
- Inserimento rapido delle transazioni.
- Gestione delle transazioni ricorrenti.
- Gestione dei prelievi e dei trasferimenti tra conti.

### Budgets
- Creazione e gestione dei budget.
- Organizzazione per categoria.
- Soglie di avviso configurabili.
- Gestione degli importi non utilizzati e degli eventuali superamenti.

Quando un mese termina con una spesa superiore al budget, l'importo eccedente non viene trasferito al mese successivo. Viene invece riportata soltanto la quota non utilizzata.

### Savings goals
- Creazione di obiettivi di risparmio.
- Indicazione dell'importo obiettivo e dei progressi.
- Allocazione di denaro già disponibile.

### Calendar
- Visualizzazione delle transazioni e degli elementi ricorrenti.
- Separazione tra eventi previsti e movimenti effettivamente registrati.
- I saldi cambiano soltanto quando una transazione viene registrata.

### Analytics
- Grafici e riepiloghi della situazione finanziaria.
- Disponibilità delle analisi subordinata alla presenza di uno storico sufficiente.
- La schermata richiede 30 giorni di calendario dalla prima transazione, non 30 transazioni.

Prima del raggiungimento della soglia, l'applicazione mostra quanti giorni di storico sono stati raccolti e non presenta dati stimati.

### Alerts
- Avvisi interni all'applicazione.
- Soglie predefinite all'80% e al 100% del budget.
- Possibilità di modificare le soglie generali e quelle delle singole categorie.
- Nessuna notifica push.

### Export e backup
- Backup locali automatici, con conservazione degli ultimi cinque.
- Esportazione di un backup completo.
- Esportazione delle transazioni in CSV.
- Esportazione dei report di analytics.

## 6. Sincronizzazione tra dispositivi

Vault utilizza un'architettura local-first: ogni dispositivo conserva una propria copia dei dati. La sincronizzazione opzionale avviene attraverso un GitHub Gist.

I dati vengono cifrati sul dispositivo prima di essere inviati al Gist.

### Funzionamento

Il sistema confronta tre versioni:
1. La copia locale del dispositivo.
2. La copia remota presente nel Gist.
3. L'ultima versione condivisa da entrambi i dispositivi.

Quando una modifica è presente su un solo dispositivo, viene mantenuta. Quando entrambi i dispositivi hanno modificato lo stesso elemento in modo differente, viene generato un conflitto.

In caso di conflitto:
- La sincronizzazione viene bloccata fino alla risoluzione.
- L'applicazione mostra entrambe le versioni.
- È possibile mantenere la versione locale, quella remota oppure entrambe come transazioni separate.
- Prima della risoluzione viene creato un backup locale.

Le eliminazioni vengono registrate attraverso marcatori specifici, in modo da distinguere un elemento eliminato da uno mai esistito.

I saldi non vengono sincronizzati: sono ricalcolati a partire dal saldo iniziale e dalle transazioni registrate.

### Cifratura

- Algoritmo: AES-256-GCM.
- Derivazione della chiave: PBKDF2, con 310.000 iterazioni.
- La passphrase non viene salvata né inviata a GitHub.
- Ogni dispositivo deriva la chiave dalla stessa passphrase.

La perdita della passphrase rende illeggibile la copia remota cifrata.

Il Gist è configurato come *secret*, cioè non elencato pubblicamente, ma non privato. La protezione dei dati dipende dalla cifratura effettuata dall'applicazione.

### Verifiche della sincronizzazione

La sincronizzazione è stata testata con un Gist simulato. I test hanno incluso:
- Modifiche effettuate su un solo dispositivo.
- Eliminazioni.
- Conflitti tra versioni.
- Push simultanei.
- Collegamento di un dispositivo vuoto.
- Collegamento di un dispositivo con dati già presenti.
- Passphrase errata.
- Versioni di file più recenti.
- Errori di rete.
- Verifica della mancata duplicazione degli elementi previsti registrati su entrambi i dispositivi.

Il flusso completo con un file cifrato manomesso o corrotto non risulta testato.

Dopo l'integrazione, la sincronizzazione è stata utilizzata tra iPhone e Mac, sia automaticamente sia manualmente, nell'uso quotidiano.

## 7. Processo di sviluppo

Vault è il primo progetto in cui il processo di sviluppo è stato organizzato attraverso documentazione, pianificazione e regole definite prima della scrittura del codice.

Il primo commit del repository, il 1° novembre 2026, contiene già la specifica di prodotto, il modello dei dati e il design system.

Il repository include inoltre:
- `DESIGN.md`: documentazione del sistema visivo e dell'interfaccia.
- `PLAN.md`: pianificazione delle fasi e stato di avanzamento.
- `AGENTS.md`: regole per gli agenti, struttura del codice e convenzioni operative.
- Brief dedicati alle singole schermate.

Il processo ha seguito quest'ordine generale:
1. Preparazione della documentazione di prodotto e tecnica.
2. Definizione del sistema visivo.
3. Implementazione della struttura di base e delle schermate principali.
4. Implementazione di budget, obiettivi di risparmio e calendario.
5. Implementazione di analytics e sincronizzazione.
6. Animazioni e rifiniture dell'interfaccia.

Non tutte le schermate sono state progettate individualmente: alcune schermate di dettaglio e alcuni sheet sono stati sviluppati utilizzando il design system già definito.

La documentazione di progetto contiene anche elementi non ancora progettati, tra cui il comportamento della ricerca nella versione desktop.

### Test e verifiche

Il repository contiene 33 file di test.

Le regole di sviluppo richiedevano test e build completata correttamente alla fine di ogni fase. La pull request di integrazione riporta 560 test superati.

Non è configurata una verifica automatica sul repository a ogni push.

## 8. Cronologia dello sviluppo

| Data | Attività |
|---|---|
| 1 novembre 2026 | Primo commit con specifica, modello dei dati e design system. Inizio dello sviluppo dell'applicazione. |
| 1 novembre 2026 | Implementazione di Settings, Accounts, Transactions, quick-add e Overview. |
| 2 novembre 2026 | Implementazione di onboarding, Budgets, Savings Goals, Calendar, Analytics, avvisi interni e sincronizzazione Gist. |
| 3 novembre 2026 | Merge della pull request, correzione dell'hosting e implementazione delle animazioni. |

Il repository registra 15 commit distribuiti nell'arco di tre giorni. L'ultimo commit disponibile è del 3 novembre 2026.

## 9. Limiti e caratteristiche operative

- Le transazioni vengono inserite manualmente.
- Non è presente una connessione diretta ai conti bancari.
- Non è previsto l'import automatico delle transazioni.
- I dati sono conservati nel browser attraverso IndexedDB.
- I backup locali dipendono dalla disponibilità dello storage del dispositivo.
- In caso di perdita del dispositivo o cancellazione dello storage del browser, i backup locali non sono sufficienti a recuperare i dati.
- Per conservare una copia indipendente è necessario esportare manualmente un backup oppure utilizzare la sincronizzazione cifrata.
- Gli avvisi sono disponibili soltanto all'interno dell'applicazione.
- La sincronizzazione richiede la stessa passphrase sui dispositivi interessati.

Non è stata documentata una comparazione tra Gist, iCloud o soluzioni basate su backend. Il progetto non utilizza un server proprietario.

## 10. Stack tecnologico

- **Frontend:** React, TypeScript.
- **Architettura:** Progressive Web App (PWA).
- **Storage locale:** IndexedDB.
- **Grafici:** SVG.
- **Sincronizzazione:** GitHub Gist.
- **Cifratura:** AES-GCM, PBKDF2.
- **Hosting:** Vercel.
- **Progettazione:** Claude Design.
- **Sviluppo:** agenti AI.

## 11. Stato del progetto

Vault è online e viene utilizzato quotidianamente da novembre 2026.

La sincronizzazione tra iPhone e Mac è stata completata il 2 novembre 2026. La relativa pull request è stata integrata il 3 novembre 2026.

Non è ancora disponibile uno storico di utilizzo sufficientemente lungo per valutare eventuali cambiamenti nelle abitudini finanziarie o risultati nel medio periodo.