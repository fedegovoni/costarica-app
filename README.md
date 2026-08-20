# Costa Rica 2026/27 — app di viaggio

Web app per consultare l'itinerario del viaggio in Costa Rica
(26/12/2026 → 10/01/2027): mappa delle tappe, dettaglio giorno per giorno e
informazioni generali di viaggio.

## Avvio

```bash
npm install
npm run dev          # http://localhost:4100
```

Per consultarla dal telefono sulla rete di casa, avvia il dev server e apri
`http://<ip-del-mac>:4100`.

## Comandi

| Comando | Cosa fa |
| --- | --- |
| `npm run dev` | Server di sviluppo sulla porta 4100 |
| `npm run build` | Build di produzione (valida anche `content/itinerary.json`) |
| `npm run lint` | ESLint |
| `npm test` | Test unitari (Vitest) |
| `npm run test:uat` | Test di accettazione (Playwright) |

## Dati

- `content/itinerary.json` — itinerario, tappe, attività, pernottamenti,
  contatti pubblici e numeri di emergenza. Versionato.
- `content/private/trip-private.json` — dati dei partecipanti, prenotazione voli,
  noleggio, assicurazione. **Mai versionato.** Parti da
  `content/trip-private.example.json`.
- Foto dei passaporti: `public/passaporti/` (gitignorata).

Lo schema è in `docs/data-model.md`. La fonte di verità del contenuto è la
pagina Notion "Costa Rica": quando le due divergono, vince Notion.

## Come si lavora qui

Il progetto usa la pipeline di agenti descritta in `AGENTS.md`:

```
business-analyst → ui-designer → implementer → uat-tester
```

Nessuna implementazione senza use case in `docs/use-cases/`, nessuna UI senza
spec in `design/`.

## Documentazione

- `AGENTS.md` — dominio, stack, pipeline, vincoli
- `docs/use-cases/` — UC-01 Mappa, UC-02 Day-by-day, UC-03 Informazioni generali
- `docs/data-model.md` — schema dei dati
- `docs/privacy.md` — trattamento dei dati personali
- `docs/domain-glossary.md` — glossario
- `design/design-system.md` — token e componenti
- `tests/uat/uat-cases.md` — test case di accettazione
