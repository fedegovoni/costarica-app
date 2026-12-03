# Report UAT — 03/12/2026 (riallineamento specs al piano del 29/11)

**Scopo:** classificare i fallimenti delle specs dopo il riallineamento di `content/itinerary.json` (29/11) e
aggiornare le asserzioni obsolete. **Ambiente:** build di produzione locale (`next build` + `next start -p 4100`,
`UAT_BASE_URL=http://127.0.0.1:4100`), con `content/private/` presente. Fixture TC-36 / TC-46b / TC-47 non disponibili
(test saltati). Nessuno screenshot di schermate con dati personali: `/info` solo sezione "Contanti"; smoke ora con
`screenshot: "off"`. Nessun dato personale in questo report.

Classi: **A** attesa obsoleta (aggiornata sui dati di `itinerary.json`), **B** bug/regressione reale (test non toccato),
**C** flaky / limite del dev server (solo attese corrette).

## Conteggi

| | desktop | mobile |
| --- | --- | --- |
| Prima (`npm run dev`) | 32 fail / 11 pass / 6 skip | 31 fail / 12 pass / 6 skip |
| Dopo (build prod) | 2 fail / 42 pass / 5 skip | 3 fail / 39 pass / 7 skip |

Unit test: 31/31. TC-22 mobile è intermittente: passa in una run su tre circa (vedi B2).
Gli skip sono i test per-progetto (TC-27 solo mobile, TC-27b/TC-28/TC-A8 solo desktop) e le 3 fixture.

## Tabella TC

| TC | Classe | Azione | Stato finale |
| --- | --- | --- | --- |
| smoke TC-02 | A | h1 del 27/12 ora "Verso Bahía Drake via Uvita e Sierpe" | PASS |
| smoke TC-03 | A | primo volo 26/12 ore 06:00 (non 06:05); aggiunto ordine 06:00 < 09:30 < 19:17 | PASS |
| smoke TC-04 | A | titolo giorno 2 aggiornato | PASS |
| smoke TC-30/45 | A | a `/info` totale e riga coincidono (unico contanti): 2 occorrenze di "US$242,30" | PASS |
| TC-11 | A | spostamento con "via" e due mezzi spostato al 29/12 (Drake → Dominical via Sierpe); Térraba non esiste più | PASS |
| TC-12 | A | "Nessuno spostamento: resti a Bahía Drake" ora il 28/12 | PASS |
| TC-13 | A | 26/12: riassunto "Immigrazione e bagagli a SJO (~45')" (il ritiro auto è il 27/12 08:30) | PASS |
| TC-15 | A | dati incompleti ora sul 29/12 (07:15 unico orario, "Pranzo a Drake" senza orario, 2 da prenotare, Cabinas La Parcela) | PASS |
| TC-17 | A | 02/01: Airbnb a Curubandé, "Tamarindo → Curubandé / Rincón de la Vieja" | PASS |
| TC-19, TC-19b | B | non toccati (BUG-1 noto, vedi B1) | FAIL (desktop+mobile) |
| TC-19c | C | in dev offline non naviga; con build prod passa | PASS |
| TC-21 | A | Manuel Antonio apre giorno 5 (30/12) | PASS |
| TC-22 | A + B | `?tappa=curubande`; attesa fissa sostituita da `expect.poll`. Resta B2 su mobile | PASS desktop / FAIL intermittente mobile |
| TC-23/29 | C | in dev navigazione offline fallisce; prod passa | PASS |
| TC-24 | A | La Fortuna: arrivo lun 04/01, partenza mar 05/01, giorno 10 | PASS |
| TC-26 | A | Sierpe "dom 27/12, mar 29/12"; Térraba sostituito da Puntarenas (traghetto) "gio 31/12" | PASS |
| TC-27 | A | Puerto Viejo non esiste: sostituito da Tamarindo (Turrialba coperto da Irazú, vedi U1) | PASS (mobile) |
| TC-27b | A | Puerto Viejo → Turrialba | PASS (desktop) |
| TC-28 | C | in dev Invio sul marker non naviga; prod passa. Causa non indagata nel dev server | PASS |
| TC-61 | A | giorno con "da prenotare" e "da decidere" ora il 31/12 (scheda 6) | PASS |
| TC-30 | A | avviso nel dettaglio 28/12 (seconda notte) US$242,30; chip solo sul 27/12 (check-in), non sul 28/12 | PASS |
| TC-31 | A | deposito non esiste più: ritargetizzato a "capodanno senza avviso" | PASS |
| TC-32 | A | 08/01 ora "Solo carta, niente contanti: US$151,36"; nessun PayPal | PASS |
| TC-33 | A | un solo promemoria: 26/12 (check-in Drake il 27/12) | PASS |
| TC-34 | A | seconda notte = 28/12 | PASS |
| TC-35 | A | elenco "solo carta" letto da JSON (26/12, 29/12, 30/12, 04/01, 08/01); convivenza promemoria+solo carta sul 26/12; aggiunto `goto` mancante | PASS |
| TC-36 | A | riscritto su `lod-drake` senza importo, testi da `pagamento.ts`; fixture assente | BLOCKED (non eseguito) |
| TC-37 | A | importi 242,30; aggiunto 26/12 (promemoria) | PASS |
| TC-38 | A | filtrate le cifre vuote dei riferimenti non numerici ("prenotato da un compagno"); aggiunto 26/12. Controlli su codici e nomi invariati | PASS |
| TC-39 | A | casi monocromatici: 26/12 (promemoria + solo carta), 27/12, 28/12, 08/01 | PASS |
| TC-45 | A | totale US$242,30, una riga, nessun "di cui", nessuna struttura solo carta/senza pagamento | PASS |
| TC-46a | A | stessa verifica di TC-45 offline | PASS |
| TC-46b, TC-47 | — | fixture assente; TC-47 ora "pagamento tolto a lod-drake" | BLOCKED |
| avvisi TC-60 | A | chip a 360px: "Solo contanti US$242,30" (27/12) e "Domani: contanti US$242,30" (26/12) | PASS |

Privacy invariata: TC-06, TC-18, TC-38 (codici, nomi) passano; nessuna asserzione indebolita.

## Bug reali (B)

- **B1 — Offline su giorno non prefetchato (BUG-1, noto da report 20/09 e 25/09).** Repro: build prod, caricare `/giorni`, offline, cliccare "Giorno 5" senza averlo mai avuto in viewport. Atteso: dettaglio 30/12. Ottenuto: `chrome-error://chromewebdata/` (desktop) o nessuna navigazione (mobile). TC-19 e TC-19b FAIL su desktop e mobile. Bug funzionale, impatta l'uso in viaggio senza rete.
- **B2 — TC-22 mobile: mappa non sempre centrata su `?tappa=curubande`.** Repro: iPhone 14, da `/giorni/2027-01-02` toccare "Vedi sulla mappa". Atteso: marker entro 40px dal centro. Ottenuto: 79-94px in orizzontale, dopo attesa fino a 10s; in alcune run passa. Desktop passa. Ipotesi non verificata: interferenza fra `flyTo` (MapView.tsx:307) e il pan della card. Bug funzionale intermittente.

## Usabilità

- **U1 — Turrialba / Irazú sovrapposti su mobile.** Allo zoom iniziale il marker di Irazú intercetta il tocco su Turrialba (tap fallisce, target 44px sovrapposti). Raggiungibile solo dopo zoom o da tastiera.

## Domande aperte (per il business-analyst)

1. Con `lod-drake` privo di importo, `/info` mostrerebbe "almeno US$0" (totale di una sola riga mancante). Va bene o serve "importo da confermare" senza totale?
2. London Themed Cabin (31/12, 185,29 EUR con Apple Pay) e i due Airbnb "prenotati da un compagno" non hanno `pagamento` strutturato: il dato è solo nelle note. Si vuole modellare il pagamento in EUR / il fatto che sia già pagato?
3. Il testo "Deposito in contanti" non è più raggiungibile con dati reali (solo unit test). Tenere TC-31 come caso "senza avviso" o ripristinare una fixture per il deposito?
4. Servono fixture ufficiali per TC-36, TC-46b, TC-47 (oggi non eseguibili).
5. Le notti Rio Celeste, Bajos del Toro, Turrialba sono "da prenotare": confermare il testo atteso in `/giorni` (oggi "Da prenotare" con nome tappa) per un futuro TC dedicato (TC-05 non automatizzato).
6. TC-07, TC-08, TC-09 non sono automatizzati: orari voli del 09-10/01 verificati solo a vista su `itinerary.json` (ATL → CDG 15:45, arrivo CDG 10/01 06:10), non via Playwright.

## Nota di esecuzione

La config avvia `npm run dev`: in dev falliscono per limite del server TC-19c, TC-23/29 e TC-28. Eseguire gli UAT su build di produzione:
`npm run build && npx next start -p 4100`, poi `UAT_BASE_URL=http://127.0.0.1:4100 npx playwright test --project=<desktop|mobile> --workers=2`.

**Conteggio finale:** desktop 42 pass / 2 fail / 5 skipped; mobile 39 pass / 3 fail / 7 skipped (TC-22 intermittente).
