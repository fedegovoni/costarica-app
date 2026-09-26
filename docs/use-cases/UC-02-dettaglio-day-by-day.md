# UC-02 — Dettaglio giorno per giorno

**Stato:** `DRAFT` (implementato in versione iniziale; da rivedere con Federico).
Estensione "avvisi di pagamento": `READY_FOR_DESIGN` (25/09/2026).
**Attore:** partecipante al viaggio
**Sezione:** Day-by-day

## Precondizioni
- L'itinerario contiene i giorni dal 26/12/2026 al 10/01/2027.

## Trigger
La domanda tipica in viaggio: *a che ora devo essere dove, dove dormo stasera,
chi chiamo se non ci arrivo.*

## Flusso principale
1. Il partecipante apre la sezione **Giorni** e vede l'elenco dei giorni; se è in viaggio,
   un pulsante lo porta direttamente a **oggi**.
2. Aprendo un giorno vede, nell'ordine:
   a. numero del giorno, data estesa e titolo; se domani c'è un check-in con contanti, il
      **promemoria contanti** (RB-C5);
   b. **tabella delle attività** ordinate per ora di inizio, con ora di fine quando nota,
      tipo, stato di prenotazione, luogo e note;
   c. **pernottamento**: struttura, stato e riferimento della prenotazione, link alla mappa;
      se previsto, l'**avviso di pagamento** (contanti, deposito o solo carta; RB-C1…RB-C8);
   d. **il posto**: descrizione, informazioni utili con fonte e data, luoghi di interesse;
   e. **contatti del giorno**: guida, struttura, con numero cliccabile.
3. Frecce avanti/indietro e un selettore permettono di spostarsi tra i giorni.

> Le righe dell'elenco giorni e l'intestazione del dettaglio (punto 2a) sono la **scheda
> del giorno** definita in **UC-04**.

## Flussi alternativi ed eccezioni
- **A1 — Giorno senza pernottamento** (09/01, notte in volo): lo si dice esplicitamente.
- **A2 — Attività senza orario**: compare in fondo alla lista, con "orario da definire".
- **A3 — Giorno proposto** (`Day.stato = proposta`): è marcato come non ancora confermato.
  Oggi nessun giorno è in questo stato.
- **A4 — Primo/ultimo giorno**: la freccia corrispondente è inattiva, non porta a un errore.
- **A5 — Nessuna connessione**: la vista è interamente statica e resta disponibile.
- **A6 — "Oggi" fuori dal periodo**: prima della partenza o dopo il rientro non compare
  il pulsante "Vai a oggi"; l'elenco resta il punto d'ingresso.
- **A7 — Pernottamento con avviso di pagamento** (estensione sotto). Contanti e deposito: in
  evidenza il giorno di check-in, promemoria il giorno prima. Solo carta: nella sezione
  pernottamento. Importo mancante: "importo da confermare", mai un importo inventato.

## Regole di business
- Le attività sono ordinate per **ora di inizio**; quelle senza orario restano in coda
  nell'ordine di inserimento e non vengono mai scartate.
- Gli orari sono ora locale del Costa Rica, **salvo i voli**, che riportano nelle note
  il fuso di riferimento.
- Lo stato di prenotazione è portato da **icona + testo**, mai dal solo colore.
- I contatti del giorno includono quelli del giorno e quelli del pernottamento;
  i numeri di emergenza generali stanno in UC-03, non ripetuti qui.

## Estensione — Avvisi di pagamento sul pernottamento
**Stato dell'estensione:** `READY_FOR_DESIGN` (Q-C1…Q-C4 decise da Federico il 25/09/2026)
**Richiesta originale (Federico, 25/09/2026):** "Aggiungi il warning che indica che il
pagamento deve avvenire in contanti" per i pernottamenti.

**Problema.** Oggi le modalità di pagamento sono solo nel testo libero `Lodging.note`: in
viaggio nessuno lo legge finché non è al banco. A Drake non c'è bancomat: scoprirlo
all'arrivo significa non poter pagare.

**Pernottamenti interessati (dati attuali, da `Lodging.note`, allineati a Notion):**

| Lodging | Notti | Tipo | Importo | Alternativa / nota |
| --- | --- | --- | --- | --- |
| `lod-drake` — Cabañas Tico Gringo | 28–29/12 | `contanti` | US$197,10 (totale 2 notti) | A Drake non c'è bancomat: prelevare prima. Momento del pagamento non noto |
| `lod-capodanno` — Nani House | 31/12 | `deposito_contanti` | US$70 | All'arrivo, restituito al check-out; il soggiorno è pagato con carta su Booking |
| `lod-sjo-2` — 3 Min from SJO airport Kaeli | 08/01 | `contanti` + alternativa PayPal | US$141,25 | Pagare prima dell'arrivo per ricevere il codice della cassetta chiavi. Metodo non ancora deciso |
| `lod-sjo-1` — Hilton Garden Inn | 26/12 | `solo_carta` | US$195,90 | Da pagare in struttura |
| `lod-dominicalito` — The Elements | 30/12 | `solo_carta` | US$178,54 | |
| `lod-curubande` — Cañon de la Vieja Lodge | 01/01 | `solo_carta` | US$218,15 | Addebitati dalla struttura nei 2 giorni prima dell'arrivo |
| `lod-monteverde` — Refugio Verde | 04/01 | `solo_carta` | US$209,60 | Da pagare in struttura |
| `lod-bajos-del-toro` — Blue Morpho | 05/01 | `solo_carta` | US$220,35 | |

Villa Prats, Campo Verde e La Costa de Papito accettano carta o contanti: nessun avviso.

### Regole di business
- **RB-C1 — Dato strutturato, non testo.** Gli avvisi nascono dal campo opzionale
  `Lodging.pagamento` (vedi "Dati coinvolti"), mai dal parsing di `Lodging.note`. Il campo va
  aggiunto anche su Notion (una proprietà per pernottamento): **richiesta di aggiornamento
  Notion**. Gli importi della tabella vengono dalle note attuali; se cambiano, vince Notion.
- **RB-C2 — Tipi e testi.** Sempre icona + testo, i tipi si distinguono a parole.
  - `contanti` senza alternativa: "Pagamento solo in contanti: US$197,10".
  - `contanti` con alternativa: "Pagamento in contanti (USD) o PayPal: US$141,25".
  - `deposito_contanti`: "Deposito in contanti: US$70 — restituito al check-out".
  - `solo_carta`: "Solo carta, niente contanti: US$195,90".
- **RB-C3 — Importo.** Valuta esplicita (`US$`), formato italiano con virgola decimale. È il
  totale del soggiorno, non per notte. Se manca, "importo da confermare" sostituisce la cifra
  in **ogni** tipo, anche contanti o PayPal e deposito (es. "Deposito in contanti: importo da
  confermare — restituito al check-out"). Mai un importo stimato o calcolato.
- **RB-C4 — Nessuna ipotesi sul momento.** L'avviso non dice "al check-in" o "al check-out" se
  il dato non c'è (Drake). Dice "prima dell'arrivo" solo se sta nella nota (Kaeli).
- **RB-C5 — Quando compaiono contanti e deposito** (`contanti`, `deposito_contanti`).
  - **Giorno di check-in** (prima notte del soggiorno): avviso in evidenza in testa alla
    sezione pernottamento; in forma compatta nella scheda del giorno in `/giorni` e sulla
    mappa (UC-04 RB-8), **non** nella scheda in testa al dettaglio (UC-04 RB-6, eccezione).
  - **Notti successive dello stesso soggiorno** (29/12 a Drake): l'avviso resta nella sezione
    pernottamento, non nella scheda.
  - **Giorno prima del check-in** (giorno di calendario precedente, ovunque si dorma): nel
    dettaglio compare per esteso il **promemoria contanti**; in forma compatta nella scheda,
    con la stessa eccezione del dettaglio. Testi attuali:
    - 27/12: "Domani serve contante: US$197,10 per Cabañas Tico Gringo" (+ nota sul bancomat);
    - 30/12: "Domani serve contante: deposito di US$70 per Nani House, restituito al
      check-out" (testo approvato da Federico);
    - 07/01: "Domani: US$141,25 in contanti (USD) o PayPal per 3 Min from SJO airport Kaeli".
    Nessun promemoria se il check-in è il primo giorno del viaggio.
  - Il promemoria è distinto dall'avviso del pernottamento di stanotte: il 30/12 compaiono
    sia il promemoria per Nani House sia l'avviso "solo carta" di The Elements, senza
    confonderli.
- **RB-C6 — Quando compare "solo carta".** Nella sezione pernottamento del dettaglio, in ogni
  notte del soggiorno. Non va nella scheda, non genera promemoria, non entra nel totale
  contanti. *Assunzione a basso rischio:* è un'informazione utile al banco, non un'azione
  da preparare.
- **RB-C7 — Nota.** Un testo breve opzionale accompagna l'avviso e il promemoria nel
  dettaglio (es. "A Drake non c'è bancomat: prelevare prima", "Pagare prima dell'arrivo per
  ricevere il codice della cassetta chiavi"). Non entra nella scheda. `Lodging.note` resta
  invariata.
- **RB-C8 — Stato del dato.** L'avviso vale finché il campo è presente. Quando un pagamento è
  fatto in anticipo (es. Kaeli via PayPal) o il metodo è deciso, si aggiorna Notion e poi il
  JSON: l'app non gestisce uno stato "pagato".
- **Totale contanti in `/info`:** vedi UC-03 RB-6.

## Dati coinvolti
`Day`, `Activity`, `Place`, `Lodging`, `Contact`.

**Campo nuovo** (da formalizzare in `docs/data-model.md` a cura dell'`implementer`):
`Lodging.pagamento?: { tipo: "contanti" | "deposito_contanti" | "solo_carta", importo?: number,
valuta: "USD", alternativa?: string, nota?: string }`. Assente = nessun avviso. Validazione a
build time: `tipo` nell'elenco, `importo` > 0 se presente, `alternativa` ammessa solo con
`tipo = contanti`.

## Criteri di accettazione
- **CA1** — Dato un giorno con attività alle 12:30, alle 17:00 e una senza orario,
  quando si apre il giorno, l'ordine è 12:30, 17:00, senza orario.
- **CA2** — Dato il 09/01, quando si apre il giorno, è indicato che non c'è pernottamento.
- **CA3** — Dato un pernottamento `da_prenotare`, quando si apre il giorno, lo stato è
  leggibile anche in bianco e nero.
- **CA4** — Dato un contatto con numero, quando lo si tocca, parte una chiamata (`tel:`).
- **CA5** — Dato il primo giorno, quando lo si apre, la freccia "precedente" non naviga.
- **CA6** — Data un'informazione utile, quando la si legge, sono visibili fonte e data di raccolta.

### Criteri di accettazione — avvisi di pagamento
- **CA-C1** — Dato il 28/12, quando si apre il giorno, in testa alla sezione pernottamento
  compare "Pagamento solo in contanti: US$197,10" con icona + testo e la nota "A Drake non
  c'è bancomat: prelevare prima"; nessuna indicazione di check-in o check-out.
- **CA-C2** — Dato il 31/12, quando si apre il giorno, compare "Deposito in contanti: US$70 —
  restituito al check-out", distinguibile a parole dal pagamento in contanti.
- **CA-C3** — Dato l'08/01, quando si apre il giorno, compare "Pagamento in contanti (USD) o
  PayPal: US$141,25" con la nota "Pagare prima dell'arrivo per ricevere il codice della
  cassetta chiavi".
- **CA-C4** — Dati il 27/12, il 30/12 e il 07/01, quando si apre il giorno, compare il
  promemoria per il check-in di domani con struttura e importo (Drake, Nani House, Kaeli);
  il 07/01 compare anche se si dorme a Puerto Viejo. Il 30/12 il testo è "Domani serve
  contante: deposito di US$70 per Nani House, restituito al check-out".
- **CA-C10** — Dati il 27/12 e il 28/12, quando si apre il dettaglio, promemoria e avviso
  compaiono una sola volta, per esteso; la scheda in testa non li ripete.
- **CA-C5** — Dato il 29/12 (seconda notte a Drake), quando si apre il giorno, l'avviso è
  nella sezione pernottamento; la scheda del giorno non lo riporta; non c'è promemoria.
- **CA-C6** — Dati il 26/12, 30/12, 01/01, 04/01 e 05/01, quando si apre il giorno, la sezione
  pernottamento mostra "Solo carta, niente contanti" con l'importo; la scheda no.
- **CA-C7** — Dati il 02/01 (Campo Verde, carta o contanti), il 09/01 e il 10/01 (nessun
  pernottamento), quando si aprono, nessun avviso di pagamento, nessun promemoria, nessun errore.
- **CA-C8** — Dato un pernottamento con `pagamento` senza `importo` (fixture di test), quando
  si apre il giorno, avviso e promemoria dicono "importo da confermare" al posto della cifra,
  per qualsiasi tipo.
- **CA-C9** — Data l'assenza di rete, quando si aprono il 27/12 e il 28/12, promemoria e
  avviso sono presenti e completi.

## Criteri di privacy
I riferimenti di prenotazione mostrati qui sono quelli **non personali** dell'itinerario.
I codici legati a una persona (prenotazione voli) stanno in UC-03 e sono mascherati.

**Avvisi di pagamento.** Nessun dato personale dei partecipanti (niente nomi, passaporti,
telefoni personali, numeri di carta o account PayPal). Importi e modalità di pagamento sono
dati dell'itinerario, in `content/itinerary.json`. Rischio residuo dichiarato: in un deploy
pubblico non protetto avviso e promemoria rivelano che il gruppo porta contanti in un luogo
e in una data precisi. È la stessa classe di rischio "casa vuota" dell'itinerario
(`docs/privacy.md`) e va considerata nella decisione di proteggere l'app. Avviso e
promemoria non mostrano `riferimentoPrenotazione`.

## Fuori scope
Modifica dell'itinerario dall'app, note condivise, spunta delle attività fatte.
Per gli avvisi di pagamento: stato "pagato" gestito dall'app, conversione di valuta,
promemoria di restituzione del deposito al check-out, calcolo del contante da avere in tasca
giorno per giorno.

## Note aperte per Federico
1. Serve poter spuntare le attività fatte durante la giornata?
2. Nella vista giorno serve anche il meteo previsto, o è rumore?
3. Le attività opzionali (es. Reserva Sloths del 30/12) vanno marcate come tali con un
   tipo dedicato, o basta la nota?

### Avvisi di pagamento — decisioni (Federico, 25/09/2026)
- **Q-C1 — Promemoria il giorno prima:** sì, per ogni pernottamento con contanti o deposito
  (RB-C5). Il 07/01 vale anche se si dorme a Puerto Viejo.
- **Q-C2 — Kaeli:** metodo non ancora deciso. Avviso "contanti (USD) o PayPal", pagare prima
  dell'arrivo per ricevere il codice. Forma minima: tipo `contanti` + `alternativa` (RB-C2).
  Quando il metodo è deciso o il pagamento è fatto, si aggiorna Notion (RB-C8).
- **Q-C3 — Drake:** US$197,10 per le 2 notti, momento del pagamento non noto. Avviso al
  check-in del 28/12, senza ipotesi sul momento (RB-C4).
- **Q-C4 — Estensioni:** sì al totale contanti in `/info` (UC-03 RB-6) e all'avviso
  "solo carta" (RB-C6). "Solo carta" non va nella scheda; il totale resta il massimo.
- **Dal design (ratificato 25/09/2026):** niente avviso/promemoria compatti nella scheda in
  testa al dettaglio (UC-04 RB-6); testo del promemoria deposito (RB-C5); "importo da
  confermare" per ogni tipo (RB-C3); regole del blocco `/info` senza importo o senza
  contanti (UC-03 RB-6).
