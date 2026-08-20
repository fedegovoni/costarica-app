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
      Policía Turística, Ambasciata d'Italia (centralino e emergenza 24/7).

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

## Dati coinvolti
`Traveler`, `TripPrivate`, `Contact` (ruolo `emergenza` e `consolato`), `Activity` (tipo `volo`).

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

## Criteri di privacy
È la sezione più sensibile dell'app. Valgono integralmente le regole di `docs/privacy.md`:
mascheramento di default, file privati mai versionati, nessuno screenshot con dati reali,
e la sezione non va pubblicata in chiaro su un URL raggiungibile.

## Fuori scope
Upload dei documenti dall'app, cifratura locale, condivisione dei documenti tra partecipanti.

## Note aperte per Federico
1. Le foto dei passaporti vanno davvero messe nell'app, o è meglio limitarsi al numero?
2. Come viene distribuita l'app agli altri tre? Da questa risposta dipende se serve
   una protezione sulla sezione Info.
3. Servono anche i dati sanitari (gruppo sanguigno, allergie, farmaci) o sono da tenere
   fuori dall'app?
