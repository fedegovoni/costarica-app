# content/

- `itinerary.json` — itinerario, tappe, attività, pernottamenti, contatti pubblici
  e numeri di emergenza. **Versionato.** Non ci vanno dati personali né codici di
  prenotazione riconducibili a una persona.
- `trip-private.example.json` — modello del file privato. Versionato.
- `private/trip-private.json` — dati dei partecipanti (documenti), codice della
  prenotazione dei voli, noleggio auto, assicurazione di viaggio.
  **Mai versionato** (`.gitignore`). Se manca, l'app mostra la sezione
  informazioni generali in modalità ridotta.
- Le foto dei passaporti vanno in `public/passaporti/` (anch'essa gitignorata) e
  si referenziano con il solo nome file in `passaporto.fotoFile`.

Lo schema completo è in `docs/data-model.md`.
