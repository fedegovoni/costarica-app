# UC-01 — Mappa dell'itinerario

**Stato:** `DRAFT` (implementato in versione iniziale; da rivedere con Federico)
**Attore:** partecipante al viaggio
**Sezione:** Mappa

## Precondizioni
- L'itinerario in `content/itinerary.json` contiene almeno una tappa con coordinate.

## Trigger
Il partecipante vuole capire *dove* si trovano le tappe e come si succedono nello spazio,
non solo nel tempo.

## Flusso principale
1. Il partecipante apre la sezione **Mappa**.
2. L'app mostra il Costa Rica con un marker per ogni tappa dell'itinerario.
3. Ogni marker riporta il **numero del giorno** in cui la tappa viene toccata la prima volta.
4. Le tappe sono collegate da una traccia che segue l'ordine di visita.
5. Passando sopra un marker (o con il focus da tastiera) si apre la **card della tappa**
   (arrivo/partenza + scheda del giorno, UC-04). Con il puntatore, il clic sul marker apre il
   **dettaglio del giorno** (UC-02); su touch il primo tocco apre la card e il link
   "Apri giorno N" porta al dettaglio.
6. Sotto la mappa è sempre presente l'**elenco dei giorni** (16 schede del giorno, UC-04),
   con la stessa navigazione di `/giorni`.

## Flussi alternativi ed eccezioni
- **A1 — Nessuna connessione.** Le tile non caricano: la mappa resta grigia, compare un
  avviso non allarmante e l'elenco dei giorni rimane pienamente utilizzabile.
- **A2 — Arrivo dalla vista giorno.** Se si arriva con `?tappa=<id>`, la mappa si centra
  su quella tappa.
- **A3 — Tappe sovrapposte.** Più tappe vicine (es. Curú e Isla Tortuga) producono marker
  sovrapposti allo zoom di partenza. Si separano zoomando.

## Regole di business
- Una tappa compare **una sola volta** sulla mappa, associata al primo giorno in cui viene toccata.
- Il numero sul marker è il numero del giorno, non l'indice della tappa.
- Le coordinate marcate `coordinateApprossimate: true` sono indicative: non vanno usate
  per la navigazione stradale senza verifica.

## Dati coinvolti
`Place`, `Day`.

## Criteri di accettazione
- **CA1** — Dato un itinerario con N tappe distinte, la mappa mostra N marker.
- **CA2** — Dato un marker del giorno K, su dispositivo con puntatore, quando lo si clicca,
  si apre `/giorni/<data del giorno K>`; su touch, quando lo si tocca, si apre la card della
  tappa senza cambiare pagina, e toccando "Apri giorno K" si apre `/giorni/<data del giorno K>`.
- **CA3** — Data l'assenza di rete, quando si apre la mappa, l'elenco dei giorni è visibile
  e navigabile e viene mostrato un avviso testuale.
- **CA4** — Dato un link "Vedi sulla mappa" da un giorno, quando lo si segue, la mappa
  si centra sulla tappa indicata.

## Criteri di privacy
Nessun dato personale in questa sezione. L'itinerario rivela però le date di assenza da casa:
vale il vincolo di distribuzione in `docs/privacy.md`.

## Fuori scope
Navigazione turn-by-turn, calcolo dei tempi di percorrenza, tracciamento della posizione
in tempo reale.

## Note aperte per Federico
1. Le coordinate attuali sono approssimative (prese dai nomi delle località): vanno
   sostituite con quelle esatte delle strutture appena le prenotazioni sono confermate?
2. Serve distinguere sulla mappa le tappe già passate da quelle future, durante il viaggio?
3. Servono mappe offline vere (tile scaricate nel bundle) o basta il fallback a elenco?
