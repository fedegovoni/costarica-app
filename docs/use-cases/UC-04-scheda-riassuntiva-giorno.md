# UC-04 — Scheda riassuntiva del giorno

**Stato:** `READY_FOR_DESIGN` (domande Q1–Q4 decise da Federico: confermati i default,
marcati *[default]* nel testo; vedi "Decisioni")
**Attore:** partecipante al viaggio, da smartphone, spesso offline
**Sezioni:** Day-by-day (elenco e dettaglio), Mappa (card sui marker e elenco sotto la mappa)
**Richiesta originale (Federico, 19/09/2026):** "nella vista day by day metti anche la data,
usa una rappresentazione informativa di primo livello simile a quella della tabella, con
Data, Pernottamento, Spostamento, Summary delle attività. Usa questa visualizzazione nella
sezione mappa (on hover dei diversi giorni, con giorno di arrivo e di partenza dal punto
sulla mappa; nella parte bassa con i diversi giorni) e nella sezione giorni."

## Obiettivo
Una sola rappresentazione compatta del giorno — la **scheda del giorno** — che risponde in
un colpo d'occhio a: *che giorno è, dove dormo, da dove a dove mi sposto, cosa c'è in
programma e cosa manca ancora da prenotare*. La stessa scheda si riusa ovunque compaia un
giorno, così che si impari a leggerla una volta sola.

## Precondizioni
- `content/itinerary.json` valido (validazione a build time di `src/lib/itinerary.ts`).
- Nessun dato privato richiesto: la scheda funziona identica su un clone senza `content/private/`.

## Trigger
- Il partecipante scorre i giorni per capire "cosa ci aspetta" (elenco `/giorni`).
- Il partecipante apre un giorno e vuole il quadro prima del dettaglio (`/giorni/[data]`).
- Il partecipante guarda la mappa e vuole sapere quando si arriva e quando si riparte da
  una tappa (card sul marker).

## Contenuto della scheda del giorno
In quest'ordine, come righe etichettate (etichetta + valore, stile "riga di tabella"):

| Riga | Contenuto | Fonte dati |
| --- | --- | --- |
| Intestazione | "Giorno N" + **data** + titolo del giorno + badge "Proposta" se `Day.stato = proposta` | `Day.numero`, `Day.data`, `Day.titolo`, `Day.stato` |
| Pernottamento | Nome della struttura + stato di prenotazione (icona + testo) + avviso contanti nel giorno di check-in e promemoria il giorno prima (RB-8) | `Lodging` via `Day.lodgingId` |
| Spostamento | "Origine → Destinazione", eventuale "via …", icone dei mezzi | Derivato, vedi RB-3 |
| Attività | Fino a 3 voci + "+K altre" + contatori di stato | Derivato da `Day.activities`, vedi RB-4 |

## Flusso principale
1. **Elenco giorni** (`/giorni`): ogni riga dell'elenco diventa una scheda del giorno; la
   scheda intera è il link al dettaglio.
2. **Dettaglio giorno** (`/giorni/[data]`): sotto la navigazione tra giorni, al posto
   dell'attuale riga "Giorno N di M · data", compare la scheda del giorno come intestazione;
   seguono invariati tabella delle attività, pernottamento, il posto, contatti (UC-02).
   *[default — Q1]*
3. **Mappa, card sul marker** (`/mappa`): passando sopra un marker (o dandogli il focus da
   tastiera) si apre una card con:
   a. nome della tappa e regione;
   b. i **soggiorni** nella tappa: "Arrivo *data* · Partenza *data*" (RB-5), uno per riga;
   c. la scheda del giorno del marker (il primo giorno in cui la tappa è toccata, UC-01);
   d. un link "Apri giorno N" per ciascun soggiorno.
4. **Mappa, elenco sotto la mappa**: l'elenco diventa l'elenco dei **giorni** (16 schede,
   stesse di `/giorni`), non più delle tappe. *[default — Q2]*

## Flussi alternativi ed eccezioni
- **A1 — Nessuna connessione.** Tutti i dati della scheda sono nel bundle statico: le schede
  in `/giorni`, nel dettaglio e sotto la mappa restano complete. Sulla mappa le tile possono
  mancare (UC-01 A1), ma marker e card sui marker continuano a funzionare perché non
  dipendono da chiamate di rete.
- **A2 — Dispositivo touch (niente hover).** Primo tocco sul marker: si apre la card, **senza
  navigare**. Il link "Apri giorno N" dentro la card porta al dettaglio. Tocco fuori dalla
  card o su un altro marker: la card si chiude o cambia. Su dispositivi con puntatore resta
  il comportamento attuale: hover = card, clic sul marker = apre il giorno. *[default — Q4]*
- **A3 — Giorno senza pernottamento** (`lodgingId = null`: 09/01 e 10/01). La riga dice
  "Nessun pernottamento — notte in volo" se non è l'ultimo giorno (09/01) e
  "Nessun pernottamento — rientro" nell'ultimo giorno (10/01). Mai una riga vuota.
- **A4 — Giorno senza spostamento** (stessa struttura la notte prima e la notte dopo:
  29/12, 03/01, 07/01). La riga dice "Nessuno spostamento: resti a *tappa*".
- **A5 — Giorni di volo** (26/12, 09/01, 10/01). Dove manca un capo dello spostamento
  (nessun pernottamento ieri o stanotte), al suo posto compare "N voli" (RB-3).
- **A6 — Attività senza orario.** Compaiono nel riassunto senza orario, mai con un orario
  inventato; restano in coda come in UC-02.
- **A7 — Pernottamento non prenotato.** Lo stato "Da prenotare" è nella scheda con icona +
  testo: è l'informazione più importante della riga.
- **A8 — Card che uscirebbe dallo schermo** (marker vicino al bordo, smartphone piccolo).
  La card resta interamente visibile nel viewport senza scroll orizzontale.

## Regole di business
- **RB-1 — Data.** Formato: giorno della settimana abbreviato + `gg/mm/aaaa`
  (es. "sab 26/12/2026"). L'anno è obbligatorio: il viaggio scavalca il capodanno.
- **RB-2 — Pernottamento.** `Lodging.nome` + `StatoPrenotazione` (icona + testo, mai il solo
  colore). Il riferimento di prenotazione **non** compare nella scheda (sta nel dettaglio).
- **RB-3 — Spostamento** *[default — Q3]*.
  - *Origine* = tappa (`Place.nome`) del pernottamento della notte precedente;
    *destinazione* = tappa del pernottamento di stanotte.
  - Formato "Origine → Destinazione". Se origine = destinazione: "Nessuno spostamento:
    resti a *tappa*".
  - *Via*: le tappe in `Day.placeIds` diverse da origine e destinazione, nell'ordine dei
    dati ("via Sierpe, Térraba").
  - *Mezzi*: icona + etichetta per ciascun tipo presente tra le attività del giorno:
    `spostamento` = auto, `traghetto` = barca/traghetto, `volo` = volo.
  - Se manca un capo e il giorno ha attività `volo`, il capo mancante è sostituito da
    "N voli". Se mancano entrambi i capi: "N voli" se ci sono voli (10/01: "2 voli"),
    altrimenti "Nessuno spostamento".
  - Durate e chilometri **non** compaiono: oggi esistono solo come testo libero nei titoli
    delle attività (es. "≈160 km, 2h40"), non come dato strutturato.
- **RB-4 — Riassunto attività.**
  - Voci: le attività in ordine `attivitaOrdinate` (UC-02), **escluse** quelle di tipo
    `spostamento`, `traghetto` e `volo`, già rappresentate nella riga Spostamento.
  - Massimo **3 voci**, ciascuna "HH:MM Titolo" (o solo "Titolo" se senza orario), su una
    riga con troncamento a fine riga; oltre la terza: "+K altre".
  - Se dopo l'esclusione non resta nulla: "Solo trasferimento" (o "Solo voli" se le attività
    sono tutte `volo`).
  - Contatori di stato calcolati su **tutte** le attività del giorno, trasferimenti inclusi
    (la barca per Drake è da prenotare): "N da prenotare", "N da decidere" (`proposta`).
    Mostrati solo se > 0, con icona + testo.
- **RB-5 — Arrivo e partenza da una tappa (card sulla mappa).**
  - Un *soggiorno* è una sequenza di notti consecutive con `Lodging.placeId` = la tappa.
  - Arrivo = data della prima notte del soggiorno; Partenza = giorno dopo l'ultima notte.
  - Una tappa può avere **più soggiorni** (San José/Alajuela: 26/12 → 27/12 e 08/01 → 09/01):
    si mostrano tutti.
  - Tappa senza pernottamenti (Sierpe, Térraba): "Di passaggio: *date*", con le date dei
    giorni in cui compare in `Day.placeIds`. Nessuna riga Arrivo/Partenza.
  - Non si usa `Day.placeIds` per la partenza: i dati non seguono una convenzione unica
    (vedi Note, conflitto C2).
- **RB-6 — Una sola scheda.** Elenco giorni, dettaglio, card sulla mappa ed elenco sotto la
  mappa usano la stessa scheda con le stesse regole; sulla card mappa può essere compatta
  (stessi campi, spaziatura ridotta). **Unica eccezione** (Federico, 25/09/2026): la scheda
  in testa al dettaglio (`/giorni/[data]`) non mostra avviso e promemoria contanti di RB-8,
  perché il dettaglio li riporta già per esteso (UC-02 RB-C5).
- **RB-7 — Accessibilità.** La card sul marker si apre anche con il focus da tastiera; i
  target tattili (marker, "Apri giorno N") sono ≥ 44px.
- **RB-8 — Contanti nella scheda** *(estensione `READY_FOR_DESIGN` del 25/09/2026, regole
  in UC-02 RB-C1…RB-C8)*. Solo `Lodging.pagamento.tipo` = `contanti` o `deposito_contanti`;
  `solo_carta` **non** compare nella scheda.
  - **Giorno di check-in** (prima notte del soggiorno): la riga Pernottamento aggiunge un
    avviso compatto con icona + testo: "Solo contanti US$197,10", "Contanti o PayPal
    US$141,25", "Deposito contanti US$70". Senza importo, "importo da confermare" sostituisce
    la cifra in ogni tipo (es. "Contanti o PayPal — importo da confermare", "Deposito
    contanti — importo da confermare").
  - **Giorno prima del check-in**: la scheda mostra il promemoria "Domani: contanti US$…",
    distinto dalla riga Pernottamento di stanotte (27/12, 30/12, 07/01).
  - Nelle notti successive dello stesso soggiorno la scheda **non** ripete l'avviso.
  - Dove: elenco `/giorni`, card sulla mappa, elenco sotto la mappa. **Non** nella scheda in
    testa al dettaglio (eccezione di RB-6). Nota e nome della struttura del promemoria restano
    al dettaglio se non entrano su una riga.

## Postcondizioni
Nessuna modifica ai dati. L'utente arriva al dettaglio del giorno (UC-02) o resta sulla
vista corrente.

## Dati coinvolti
`Day` (numero, data, titolo, stato, placeIds, lodgingId, activities), `Activity` (oraInizio,
titolo, tipo, statoPrenotazione), `Lodging` (nome, placeId, statoPrenotazione), `Place`
(nome, regione). Nessun campo nuovo nel modello dati con i default proposti, salvo
`Lodging.pagamento` introdotto dall'estensione avvisi di pagamento (UC-02).
Nessun `Contact`, nessun `TripInfo`, nessun `Traveler`.

## Criteri di accettazione
- **CA1** — Dato l'elenco `/giorni`, quando lo si apre, ci sono 16 schede e ciascuna mostra
  numero, data nel formato "ggg gg/mm/aaaa", pernottamento con stato, spostamento e riassunto.
- **CA2** — Dato il 30/12, quando si legge la scheda, lo spostamento è
  "Bahía Drake → Dominical / Dominicalito / Uvita", via Sierpe, Térraba, con mezzi auto e barca.
- **CA3** — Dato il 29/12, quando si legge la scheda, lo spostamento è
  "Nessuno spostamento: resti a Bahía Drake".
- **CA4** — Dato il 26/12, quando si legge la scheda, lo spostamento è
  "3 voli → San José / Alajuela (aeroporto SJO)" e il riassunto contiene
  "22:30 Ritiro auto a noleggio — AVIS aeroporto SJO" ma nessun volo.
- **CA5** — Dato il 09/01, quando si legge la scheda, il pernottamento è
  "Nessun pernottamento — notte in volo" e lo spostamento è
  "San José / Alajuela (aeroporto SJO) → 2 voli".
- **CA6** — Dato il 28/12 (nessuna attività con orario), quando si legge la scheda, le voci
  non riportano orari e compare "2 da prenotare" (barca e tour del plancton).
- **CA7** — Dato un giorno con più di 3 voci ammesse nel riassunto, quando si legge la
  scheda, si vedono le prime 3 e "+K altre" con K corretto.
- **CA8** — Dato il marker di La Fortuna, quando ci si passa sopra, la card mostra
  "Arrivo sab 02/01/2027 · Partenza lun 04/01/2027" e la scheda del giorno 8.
- **CA9** — Dato il marker di San José/Alajuela, quando ci si passa sopra, la card mostra due
  soggiorni: 26/12/2026 → 27/12/2026 e 08/01/2027 → 09/01/2027.
- **CA10** — Dato il marker di Sierpe, quando ci si passa sopra, la card mostra
  "Di passaggio: lun 28/12/2026, mer 30/12/2026" e nessuna riga Arrivo/Partenza.
- **CA11** — Dato uno smartphone, quando si tocca un marker, si apre la card senza cambiare
  pagina; quando si tocca "Apri giorno N", si apre `/giorni/<data>`.
- **CA12** — Data l'assenza di rete, quando si aprono `/giorni` e `/mappa`, tutte le schede
  sono complete e la card dei marker si apre.
- **CA13** — Dati il 28/12, il 31/12 e l'08/01, quando si legge la scheda in `/giorni` e nella
  card della mappa, la riga Pernottamento riporta con icona + testo rispettivamente "Solo
  contanti US$197,10", "Deposito contanti US$70", "Contanti o PayPal US$141,25".
- **CA14** — Dati il 27/12, il 30/12 e il 07/01, quando si legge la scheda in `/giorni`,
  compare il promemoria "Domani: contanti" con l'importo, separato dalla riga Pernottamento.
- **CA15** — Dati il 29/12 (seconda notte a Drake), il 26/12 e il 05/01 (solo carta) e il
  09/01 (nessun pernottamento), quando si legge la scheda, nessun avviso né promemoria.
- **CA16** — Dati il 27/12 e il 28/12, quando si apre `/giorni/<data>`, la scheda in testa non
  contiene né promemoria né avviso compatto; il dettaglio li mostra per esteso (UC-02 CA-C1,
  CA-C4).

## Criteri di privacy
- **Dati personali in gioco:** nessuno. La scheda usa solo `content/itinerary.json`, che non
  contiene dati dei partecipanti.
- **Esclusioni esplicite:** la scheda **non** mostra `riferimentoPrenotazione` (né di attività
  né di pernottamenti), nomi dei partecipanti, telefoni. In particolare il codice di
  prenotazione dei voli non deve comparire nella scheda né nella card della mappa
  (vedi conflitto C1).
- **Contanti nella scheda (RB-8):** importo e tipo di pagamento sono dati dell'itinerario, non
  personali; il rischio "contanti a bordo in data e luogo noti" è trattato in UC-02.
- **Dove sono salvati:** nel bundle statico; nessuna chiamata di rete, nessun dato in URL
  oltre alla data del giorno.
- **Chi li vede:** chiunque abbia l'app. Vale il rischio "casa vuota" dell'itinerario
  (`docs/privacy.md`): la scheda non lo aumenta.

## Fuori scope
- Durate e chilometri strutturati degli spostamenti (vedi Q3).
- Meteo, maree, orari dei parchi nella scheda.
- Evidenziare sulla mappa giorni passati/futuri (UC-01, nota aperta 2).
- Chiudere la traccia della mappa sull'anello di ritorno a SJO (comportamento attuale di UC-01).

## Decisioni (Federico, 19/09/2026)
- **Q1 — Scheda nel day-by-day:** in entrambi i punti. Ogni riga di `/giorni` è una scheda;
  nel dettaglio la scheda sostituisce l'intestazione attuale.
- **Q2 — Elenco sotto la mappa:** 16 schede giorno, identiche a `/giorni`.
- **Q3 — Spostamento:** derivato dai pernottamenti, senza km né durate. Se in futuro
  servissero, vanno prima strutturati su Notion e poi nel modello dati.
- **Q4 — Touch:** primo tocco sul marker = card; "Apri giorno N" porta al dettaglio.
  UC-01 CA2 è aggiornato di conseguenza.

### Assunzioni dichiarate (basso rischio)
- Il titolo del giorno resta nella scheda anche se non era nell'elenco della richiesta.
- I contatori "da prenotare / da decidere" sono aggiunti al riassunto: sono lo stato del
  dato, che in viaggio conta più del titolo.

### Conflitti rilevati
- **C1 — Codice di prenotazione dei voli in chiaro nei dati versionati.** `GKXCC4` sta in
  `content/itinerary.json` (attività di volo del 26/12, 09/01, 10/01) ed è mostrato in chiaro
  dalla tabella delle attività; `docs/privacy.md` lo classifica come dato privato (rischio
  medio-alto) da tenere in `content/private/` e mascherato. Preesistente, non causato da
  questo UC: va spostato nel file privato.
- **C2 — `Day.placeIds` non ha una convenzione unica.** Alcuni giorni includono la tappa di
  partenza (30/12: Drake; 31/12: Dominical; 01/01: Montezuma; 02/01: Curubandé), altri no
  (28/12 senza Manuel Antonio, 04/01 senza La Fortuna, 06/01 senza Bajos del Toro, 08/01
  senza Puerto Viejo). Per questo RB-5 usa i pernottamenti. Da uniformare su Notion.
- **C3 — Giorni 05–08/01 (risolto).** Glossario e UC-02 li descrivevano come estensione
  "proposta"; Federico ha confermato che fanno fede i dati (Bajos del Toro → Puerto Viejo,
  `confermato`). Glossario e UC-02 allineati.
