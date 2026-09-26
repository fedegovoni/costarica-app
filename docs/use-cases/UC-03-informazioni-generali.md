# UC-03 — Informazioni generali di viaggio

**Stato:** `DRAFT` (implementato in versione iniziale; decisioni di privacy da confermare)
**Attore:** partecipante al viaggio
**Sezione:** Informazioni generali

## Precondizioni
- Facoltativa: `content/private/trip-private.json` presente e compilato.

## Trigger
Serve un dato "di sistema" e serve in fretta: al check-in, al banco del noleggio,
a un posto di blocco, o in una situazione di emergenza.

## Flusso principale
1. Il partecipante apre la sezione **Info**.
2. Vede, in blocchi distinti:
   a. **Partecipanti** — nome, telefono, stato ESTA, numero e scadenza del passaporto
      (numero mascherato), eventuale foto del documento dietro un'apertura esplicita;
   b. **Voli** — compagnia, codice di prenotazione (mascherato), passeggeri sulla
      prenotazione, elenco di tutti i segmenti con data e orario;
   c. **Noleggio auto** — società, telefono, ritiro e riconsegna, contratto e polizza
      (mascherati);
   d. **Assicurazione di viaggio** — compagnia, polizza (mascherata), centrale operativa;
   e. **Numeri utili in Costa Rica** — 911, Cruz Roja, Bomberos, Policía, Tránsito,
      Policía Turística, Ambasciata d'Italia (centralino e emergenza 24/7);
   f. **Contanti per i pernottamenti** — totale e righe per struttura (RB-6).

## Flussi alternativi ed eccezioni
- **A1 — File privato assente**: l'app mostra un avviso e degrada a modalità ridotta
  (solo i nomi dei partecipanti e i numeri di emergenza). Non è un errore.
- **A2 — Dato non ancora disponibile** (noleggio non prenotato, assicurazione non stipulata):
  il campo dice "da prenotare" / "da stipulare", non resta vuoto.
- **A3 — Nessuna connessione**: la sezione è interamente statica e resta disponibile;
  i link `tel:` funzionano comunque.

## Regole di business
- Numero di passaporto, codice di prenotazione, numero di contratto e numero di polizza
  sono **mascherati di default**: servono un tocco e un'azione esplicita per vederli.
- I numeri di emergenza sono sempre presenti, anche senza il file privato.
- L'elenco dei voli è generato dalle attività di tipo `volo` dell'itinerario: una sola
  fonte, nessuna duplicazione.
- **RB-6 — Contanti per i pernottamenti** *(estensione `READY_FOR_DESIGN` del 25/09/2026,
  richiesta di Federico; regole del dato in UC-02 RB-C1…RB-C8)*.
  - Fonte: `Lodging.pagamento` con tipo `contanti` o `deposito_contanti` in
    `content/itinerary.json`. Nessun dato privato: il blocco c'è anche in modalità ridotta (A1).
    `solo_carta` non entra.
  - Una riga per pernottamento, in ordine di check-in: data, struttura, importo, tipo.
    Oggi: 28/12 Cabañas Tico Gringo US$197,10 (solo contanti); 31/12 Nani House US$70
    (deposito, restituito al check-out); 08/01 Kaeli US$141,25 (contanti o PayPal).
  - **Totale** = somma di tutti gli importi delle righe, deposito e voci con alternativa
    inclusi: è il contante massimo che può servire. Oggi "US$408,35".
  - Sotto il totale, le due voci che lo riducono, esplicitate: "di cui US$70 deposito,
    restituito al check-out" e "di cui US$141,25 pagabili con PayPal". Nessun minimo o
    picco calcolato dall'app.
  - Importo mancante in una riga: la riga dice "importo da confermare", il totale diventa
    "almeno US$…" con "N importi da confermare", e la riga "di cui…" corrispondente (deposito
    o PayPal) si omette.
  - Nessun pernottamento con contanti o deposito: il blocco resta, con il testo "Nessun
    pernottamento richiede contanti.".

## Dati coinvolti
`Traveler`, `TripPrivate`, `Contact` (ruolo `emergenza` e `consolato`), `Activity` (tipo `volo`),
`Lodging` (`nome`, `pagamento`, notti via `Day.lodgingId`).

## Criteri di accettazione
- **CA1** — Dato il file privato presente, quando si apre `/info`, il numero di passaporto
  non è leggibile finché non si tocca "Mostra".
- **CA2** — Dato il file privato assente, quando si apre `/info`, l'app non va in errore e
  spiega cosa manca.
- **CA3** — Dato il numero 911, quando lo si tocca, parte la chiamata.
- **CA4** — Dati i sei segmenti di volo dell'itinerario, quando si apre `/info`, sono
  elencati tutti con data e orario.
- **CA5** — Dato il noleggio non ancora prenotato, quando si apre `/info`, è indicato
  "da prenotare".
- **CA6** — Dati i dati attuali, quando si apre `/info`, il blocco contanti elenca Tico Gringo
  US$197,10, Nani House US$70 (deposito) e Kaeli US$141,25 (contanti o PayPal), totale
  US$408,35, "di cui US$70 deposito, restituito al check-out" e "di cui US$141,25 pagabili
  con PayPal"; nessuna struttura "solo carta".
- **CA7** — Dato il file privato assente o la rete assente, quando si apre `/info`, il blocco
  contanti è completo.
- **CA8** — Dato un pernottamento con contanti senza importo (fixture), quando si apre
  `/info`, la riga dice "importo da confermare", il totale "almeno US$…" e la riga "di cui…"
  di quel pernottamento (se deposito o PayPal) non compare.
- **CA9** — Dato un itinerario senza pernottamenti con contanti (fixture), quando si apre
  `/info`, il blocco dice "Nessun pernottamento richiede contanti.".

## Criteri di privacy
È la sezione più sensibile dell'app. Valgono integralmente le regole di `docs/privacy.md`:
mascheramento di default, file privati mai versionati, nessuno screenshot con dati reali,
e la sezione non va pubblicata in chiaro su un URL raggiungibile.
Il blocco contanti (RB-6) non contiene dati personali (niente nomi, carte, account PayPal):
viene dall'itinerario versionato. Il rischio "contanti a bordo" è descritto in UC-02.

## Fuori scope
Upload dei documenti dall'app, cifratura locale, condivisione dei documenti tra partecipanti.

## Note aperte per Federico
1. Le foto dei passaporti vanno davvero messe nell'app, o è meglio limitarsi al numero?
2. Come viene distribuita l'app agli altri tre? Da questa risposta dipende se serve
   una protezione sulla sezione Info.
3. Servono anche i dati sanitari (gruppo sanguigno, allergie, farmaci) o sono da tenere
   fuori dall'app?
