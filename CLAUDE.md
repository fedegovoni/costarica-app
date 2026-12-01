# Costa Rica — app di viaggio

Web app per il viaggio in **Costa Rica dal 26 dicembre 2026 al 10 gennaio 2027**
(volo di rientro il 09/01, atterraggio a Bologna il 10/01). Serve ai **quattro
partecipanti** durante il viaggio: sapere dove si dorme, cosa si fa oggi, chi
chiamare se qualcosa va storto.

Fonte di verità del contenuto: pagina Notion
[Costa Rica](https://app.notion.com/p/f1aac0d17bc48303be53013127f9c815).
La pagina Notion resta il posto dove si pianifica; l'app è la **proiezione
consultabile in viaggio** di quel piano. Quando i due divergono, vince Notion e
si aggiorna `content/itinerary.json`.

## Dominio in breve

- **Partecipanti**: Nicola Balboni, Federico Govoni, Valeria Bretta, Giulia Sambri.
- **Giorno di viaggio (`Day`)**: una data del periodo, con un titolo, una tappa
  di pernottamento, una lista ordinata di attività e i contatti del giorno.
- **Attività (`Activity`)**: ora di inizio e (opzionale) di fine, titolo, tipo
  (`spostamento`, `visita`, `tour`, `volo`, `traghetto`, `pasto`, `relax`,
  `logistica`), luogo di riferimento, note, stato della prenotazione.
- **Tappa (`Place`)**: località con coordinate, regione, descrizione,
  luoghi di interesse. È l'entità che compare sulla mappa.
- **Pernottamento (`Lodging`)**: struttura, indirizzo, check-in/out, stato e
  riferimento della prenotazione, contatti.
- **Contatto (`Contact`)**: guida, struttura, noleggio auto, emergenze.
  Ogni contatto ha un ruolo e almeno un numero di telefono.
- **Dati di viaggio (`TripInfo`)**: partecipanti, voli, noleggio auto,
  assicurazione di viaggio, numeri utili del Costa Rica.

Fuso orario: dati memorizzati con data e ora **locale del Costa Rica**
(`America/Costa_Rica`, UTC−6, nessuna ora legale). Le date dei voli
intercontinentali portano esplicitamente il fuso di partenza e di arrivo.
Interfaccia e documentazione **in italiano**, formati `gg/mm/aaaa` e orari 24h.

## Le tre macro sezioni (perimetro del prodotto)

1. **Mappa** (`/mappa`) — tappe dell'itinerario su mappa interattiva; il click
   su una tappa porta al dettaglio del giorno corrispondente.
2. **Day-by-day** (`/giorni/[data]`) — navigazione giorno per giorno: tabella
   delle attività con orari di inizio e fine, pernottamento e prenotazione,
   informazioni utili sul posto, luoghi di interesse, contatti del giorno.
3. **Informazioni generali** (`/info`) — partecipanti (dati del passaporto),
   noleggio auto, assicurazione di viaggio, voli, numeri di emergenza.

## Stack

Next.js 16 (App Router) + React 19 + TypeScript · Tailwind CSS 4 ·
MapLibre GL JS con tile OpenStreetMap (nessuna API key) · `lucide-react` ·
`date-fns` / `date-fns-tz` · Vitest per i test unitari · Playwright per gli UAT.

**Niente database e niente backend**: i dati stanno in file JSON in `content/`,
letti a build time. Se in futuro servirà una sincronizzazione da Notion, sarà
uno script di export che rigenera i JSON — non un backend runtime.

## Struttura dei documenti

| Percorso | Contenuto | Proprietario |
| --- | --- | --- |
| `docs/use-cases/UC-XX-<slug>.md` | Use case, regole di business, criteri di accettazione e di privacy | `business-analyst` |
| `docs/domain-glossary.md` | Glossario del dominio viaggio | `business-analyst` |
| `docs/data-model.md` | Schema dei file in `content/` (fonte di verità dei dati) | `implementer` |
| `docs/privacy.md` | Trattamento dei dati personali dei partecipanti | `business-analyst` |
| `design/design-system.md` | Token, componenti e convenzioni visive su Tailwind | `ui-designer` |
| `design/<feature>.md` | Spec di design delle schermate | `ui-designer` |
| `tests/uat/uat-cases.md` | Test case UAT (`TC-XX`) | `business-analyst` |
| `tests/uat/report/` | Report di esecuzione UAT | `uat-tester` |
| `content/itinerary.json` | Itinerario, tappe, attività, pernottamenti (non sensibile) | `implementer` |
|  `content/private/trip-private.json` | Dati personali dei partecipanti — **mai versionato** | Federico |

## Pipeline degli agenti

```
business-analyst → ui-designer → implementer → uat-tester
   (use case)      (spec design)   (codice)    (accettazione)
```

Regole di ingaggio per il thread principale:

1. **Nessuna implementazione senza use case.** Se manca, delega prima al
   `business-analyst`.
2. **Nessuna UI senza spec di design.** L'`implementer` non inventa schermate.
3. Le domande aperte sollevate da un agente vanno girate a Federico dal thread
   principale: gli agenti non assumono, chiedono.
4. Ogni modifica ai dati dell'itinerario passa da `content/itinerary.json` e
   va riportata anche sulla pagina Notion (o viceversa): le due fonti non
   devono divergere in silenzio.

## Vincoli non negoziabili (valgono per ogni agente)

- **Dati personali**: numeri e foto dei passaporti stanno in `content/private/`
  e `public/passaporti/`, entrambi in `.gitignore`. Non finiscono mai in un
  commit, in un log, in uno screenshot di UAT o in un deploy pubblico.
  Se l'app viene pubblicata online, la sezione informazioni generali va
  protetta — vedi `docs/privacy.md`.
- **Uso in viaggio, connettività scarsa**: la copertura dati in Costa Rica è
  discontinua. L'app deve restare leggibile e navigabile offline
  (dati statici già nel bundle, nessuna chiamata bloccante a servizi esterni);
  le tile della mappa possono degradare, il resto no.
- **Un'attività senza orario è ammessa, un'attività senza giorno no.** Ogni
  attività appartiene a esattamente un giorno del viaggio.
- **Gli orari mostrati sono ora locale del Costa Rica**, salvo i segmenti di
  volo che indicano esplicitamente il fuso.
- **Le informazioni prese da internet vanno attribuite**: ogni scheda "info
  utili" cita la fonte e la data di raccolta, così che si sappia cosa è
  verificato e cosa no.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
