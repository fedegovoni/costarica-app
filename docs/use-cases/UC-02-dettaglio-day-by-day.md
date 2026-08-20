# UC-02 — Dettaglio giorno per giorno

**Stato:** `DRAFT` (implementato in versione iniziale; da rivedere con Federico)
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
   a. numero del giorno, data estesa e titolo;
   b. **tabella delle attività** ordinate per ora di inizio, con ora di fine quando nota,
      tipo, stato di prenotazione, luogo e note;
   c. **pernottamento**: struttura, stato e riferimento della prenotazione, link alla mappa;
   d. **il posto**: descrizione, informazioni utili con fonte e data, luoghi di interesse;
   e. **contatti del giorno**: guida, struttura, con numero cliccabile.
3. Frecce avanti/indietro e un selettore permettono di spostarsi tra i giorni.

## Flussi alternativi ed eccezioni
- **A1 — Giorno senza pernottamento** (09/01, notte in volo): lo si dice esplicitamente.
- **A2 — Attività senza orario**: compare in fondo alla lista, con "orario da definire".
- **A3 — Giorno proposto** (05–08/01): è marcato come non ancora confermato.
- **A4 — Primo/ultimo giorno**: la freccia corrispondente è inattiva, non porta a un errore.
- **A5 — Nessuna connessione**: la vista è interamente statica e resta disponibile.
- **A6 — "Oggi" fuori dal periodo**: prima della partenza o dopo il rientro non compare
  il pulsante "Vai a oggi"; l'elenco resta il punto d'ingresso.

## Regole di business
- Le attività sono ordinate per **ora di inizio**; quelle senza orario restano in coda
  nell'ordine di inserimento e non vengono mai scartate.
- Gli orari sono ora locale del Costa Rica, **salvo i voli**, che riportano nelle note
  il fuso di riferimento.
- Lo stato di prenotazione è portato da **icona + testo**, mai dal solo colore.
- I contatti del giorno includono quelli del giorno e quelli del pernottamento;
  i numeri di emergenza generali stanno in UC-03, non ripetuti qui.

## Dati coinvolti
`Day`, `Activity`, `Place`, `Lodging`, `Contact`.

## Criteri di accettazione
- **CA1** — Dato un giorno con attività alle 12:30, alle 17:00 e una senza orario,
  quando si apre il giorno, l'ordine è 12:30, 17:00, senza orario.
- **CA2** — Dato il 09/01, quando si apre il giorno, è indicato che non c'è pernottamento.
- **CA3** — Dato un pernottamento `da_prenotare`, quando si apre il giorno, lo stato è
  leggibile anche in bianco e nero.
- **CA4** — Dato un contatto con numero, quando lo si tocca, parte una chiamata (`tel:`).
- **CA5** — Dato il primo giorno, quando lo si apre, la freccia "precedente" non naviga.
- **CA6** — Data un'informazione utile, quando la si legge, sono visibili fonte e data di raccolta.

## Criteri di privacy
I riferimenti di prenotazione mostrati qui sono quelli **non personali** dell'itinerario.
I codici legati a una persona (prenotazione voli) stanno in UC-03 e sono mascherati.

## Fuori scope
Modifica dell'itinerario dall'app, note condivise, spunta delle attività fatte.

## Note aperte per Federico
1. Serve poter spuntare le attività fatte durante la giornata?
2. Nella vista giorno serve anche il meteo previsto, o è rumore?
3. Le attività opzionali (es. Reserva Sloths del 30/12) vanno marcate come tali con un
   tipo dedicato, o basta la nota?
