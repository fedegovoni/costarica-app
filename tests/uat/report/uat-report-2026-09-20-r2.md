# Report UAT — 20/09/2026, esecuzione 2 (verifica delle correzioni)

Riesecuzione completa dopo le correzioni di BUG-2…BUG-5. Prima esecuzione:
`tests/uat/report/uat-report-2026-09-20.md`.
**Ambiente:** build di produzione ricompilata (`next build` + `next start -p 4100`) sui dati reali;
Chromium 1280×720 e WebKit iPhone 14 con `hasTouch`. Fixture di TC-16 ricostruita sul codice nuovo
(copia in scratchpad, server :4101). Screenshot rigenerati in `tests/uat/report/screens/`
(nessuno da `/info`, nessun dato personale).

## Riepilogo

| TC | Sezione | Esito r1 | Esito r2 | Note |
| --- | --- | --- | --- | --- |
| TC-10…TC-15 | UC-04 elenco/confini | PASS | **PASS** | Contenuti invariati e coincidenti con `content/itinerary.json` |
| TC-16 | UC-04 troncamento | PASS | **PASS** | Su fixture: 3 voci + "+2 altre", titolo lungo troncato, nessuno scroll orizzontale |
| TC-17 | UC-04 dettaglio | PASS | **PASS** | |
| TC-18 | UC-04 privacy | PASS | **PASS** | Nessun `riferimentoPrenotazione` (incl. `GKXCC4`) né nome di partecipante in schede e in tutte e 12 le card |
| TC-19 | UC-04 offline | FAIL | **FAIL (noto, non risolto)** | BUG-1 aperto per decisione di Federico: vedi sotto |
| TC-20 | Mappa | PASS | **PASS** | 12 marker numerati |
| TC-21 | Mappa | PASS | **PASS** | Desktop clic → giorno; mobile primo tocco = solo card, poi "Apri giorno N" |
| TC-22 | Mappa | PASS | **PASS** | Mappa centrata sulla tappa |
| TC-23 | Mappa offline | PASS | **PASS** | Avviso di degrado + elenco leggibile, anche con sole tile bloccate |
| TC-24 | Card La Fortuna | FAIL | **PASS** | Marker 8 ora raggiungibile con hover e con tocco senza zoom; card corretta |
| TC-25 | Card SJO | FAIL | **PASS** | Marker 1 raggiungibile direttamente; due soggiorni 26→27/12/2026 e 08→09/01/2027 con "Apri giorno 1" e "Apri giorno 14" |
| TC-26 | Card Sierpe/Térraba | PASS | **PASS** | "Di passaggio: …", nessuna riga Arrivo/Partenza |
| TC-27 | Marker su touch | FAIL | **PASS** | Primo tocco = card, card dentro lo schermo, target ≥ 44px, "Apri giorno N" → dettaglio; nessuno scroll orizzontale |
| TC-28 | Marker da tastiera | PASS | **PASS** | Tab raggiunge il marker, il focus apre la card (`aria-expanded=true`), Esc chiude, Invio apre il giorno |
| TC-29 | Elenco mappa offline | PASS | **PASS** | 16 schede + 12 marker + card apribile senza rete |
| TC-60 | Trasversale mobile | FAIL | **PASS** | `/mappa` iPhone 14: `scrollWidth` 390 = viewport, nessun overflow su nessuna vista |
| TC-61 | Contrasto/monocromatico | PASS | **PASS** | Stati con icona + testo |
| A8 | Card dentro il viewport | FAIL | **PASS** | 12/12 marker: nessuna card fuori dal viewport (altezze ora 224–294px, ricalcolate all'apertura) |
| smoke TC-01…TC-06 | Regressione | PASS | **PASS** (12/12: 6 desktop + 6 mobile) | Nessuna regressione |

**Conteggio: 27 PASS · 1 FAIL (noto) · 0 BLOCKED**
(60 test Playwright: 56 pass, 4 fail — tutti riconducibili a BUG-1 su desktop+mobile — 4 skip per
viewport non pertinente).

## Verifica puntuale delle correzioni

- **BUG-2 (marker sovrapposti) — risolto.** Con `document.elementFromPoint` al centro di ciascuno dei
  12 marker, su desktop e su iPhone 14, l'elemento in cima è sempre il marker stesso (prima:
  marker 8 → Monteverde, marker 1 → Bajos del Toro). TC-24 e TC-25 ora eseguono il passo previsto
  (hover su desktop, tocco su mobile) senza zoom preliminare.
- **BUG-3 (scroll orizzontale `/mappa` mobile) — risolto.** `scrollWidth - innerWidth` = 0 su
  `/giorni`, `/giorni/2026-12-26`, `/giorni/2026-12-30`, `/giorni/2027-01-10`, `/mappa`
  (prima +111px su `/mappa`).
- **BUG-4 (card tagliata su desktop) — risolto.** Card entro il viewport per tutti e 12 i marker;
  esempi misurati: Puerto Viejo 224px, Curubandé 294px, Montezuma 224px, tutte con bordo inferiore
  dentro i 720px di viewport.
- **BUG-5 (attribuzione OSM sovrapposta) — risolto.** Pannello mobile sopra l'attribuzione:
  la riga "Alloggio a Manuel Antonio / Quepos" è leggibile per intero
  (`tests/uat/report/screens/TC-21-card-mobile-mobile.png`).
- **Tastiera** (TC-28): nessuna regressione — focus apre la card, Esc chiude e riporta il focus sul
  marker, Invio apre il giorno corrispondente.
- **Privacy** (TC-18): nessuna regressione.

## Difetto aperto

### BUG-1 — Offline: aprire un giorno non ancora prefetchato porta alla schermata di errore
**Stato: noto, non risolto (decisione di Federico).** Bug funzionale, alto, invariato rispetto a r1.

1. Aprire `/giorni` con rete attiva.
2. Disattivare la rete.
3. Toccare la scheda "Giorno 5, mercoledì 30/12/2026" (link mai entrato nel viewport da online).

- Atteso (UC-04 A1/CA12): il dettaglio si apre con la scheda identica all'online.
- Ottenuto: Chromium → `chrome-error://chromewebdata/`; WebKit/iPhone → nessuna navigazione e
  nessun messaggio, si resta su `/giorni`.
- Funziona offline: `/giorni`, `/mappa` (elenco, marker, card) e i dettagli il cui link era già
  visibile online (TC-19c PASS). Il reload offline fallisce comunque.
- Causa: assenza di un service worker / precache; non dipende da UC-04.

## Osservazioni

- **C1 (preesistente, fuori perimetro):** `GKXCC4` resta visibile in chiaro nella tabella attività
  di `/giorni/2026-12-26`, `/giorni/2027-01-09`, `/giorni/2027-01-10`.
- Da girare al business-analyst restano: requisito esplicito di disponibilità offline (BUG-1) e
  regola su densità/zoom dei marker in UC-01 (oggi risolta a livello di implementazione con l'area
  tattile circolare, ma non specificata).

## Verdetto

**Rilasciabile** per UC-04 e per la sezione Mappa: tutti i criteri di accettazione CA1–CA11 sono
verificati su desktop e su smartphone; l'unico FAIL è BUG-1, noto, esterno al perimetro di UC-04 e
accettato consapevolmente. CA12 è soddisfatto solo in parte: senza rete resta garantito ciò che è
già stato scaricato.
