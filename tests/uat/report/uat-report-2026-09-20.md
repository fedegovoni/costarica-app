# Report UAT — 20/09/2026

**Oggetto:** UC-04 "Scheda riassuntiva del giorno" (TC-10–TC-19), sezione Mappa aggiornata
(TC-20–TC-29), regressione smoke.
**Ambiente:** build di produzione locale (`next build` + `next start -p 4100`) sui dati reali
`content/itinerary.json`; `content/private/trip-private.json` presente (nessuno screenshot di `/info`).
**Browser:** Playwright 1.62.1 — progetto `desktop` (Chromium 1280×720) e `mobile`
(WebKit, iPhone 14, `hasTouch`).
**Spec eseguite:** `tests/uat/smoke.spec.ts`, `tests/uat/uc04.spec.ts`, `tests/uat/tc16.spec.ts`.
**Screenshot:** `tests/uat/report/screens/` (nessuno contiene dati personali: solo `/giorni`,
`/giorni/[data]`, `/mappa`).

## Riepilogo

| TC | Sezione | Esito | Note |
| --- | --- | --- | --- |
| TC-10 | UC-04 elenco | PASS | 16 schede, numerazione 1→16, date "ggg gg/mm/aaaa" coincidenti con i dati, tutte e tre le righe valorizzate |
| TC-11 | UC-04 30/12 | PASS | "Bahía Drake → Dominical / Dominicalito / Uvita", "via Sierpe, Térraba", mezzi auto e barca con icona + testo |
| TC-12 | UC-04 29/12 | PASS | "Nessuno spostamento: resti a Bahía Drake" |
| TC-13 | UC-04 26/12 | PASS | "3 voli → San José / Alajuela (aeroporto SJO)"; riassunto "22:30 Ritiro auto a noleggio — AVIS aeroporto SJO", nessun volo; pernottamento "Da prenotare" con icona |
| TC-14 | UC-04 rientro | PASS | 09/01 "Nessun pernottamento — notte in volo" + "SJO → 2 voli" (riassunto "05:00 Riconsegna auto — AVIS"); 10/01 "Nessun pernottamento — rientro", "2 voli", "Solo voli" |
| TC-15 | UC-04 28/12 | PASS | Nessun orario nel riassunto, "2 da prenotare", pernottamento "Da prenotare" |
| TC-16 | UC-04 troncamento | PASS | Eseguito su copia di test dell'itinerario (3 `visita` aggiunte al 29/12, build separata su :4101): 3 voci + "+2 altre", titolo lungo troncato, nessuno scroll orizzontale. Dati reali non toccati |
| TC-17 | UC-04 dettaglio | PASS | "Giorno 8 di 16 · sab 02/01/2027", "Alloggio a La Fortuna", "Curubandé / Rincón de la Vieja → La Fortuna / Arenal", elenco attività sotto invariato (tabella su desktop, lista su mobile) |
| TC-18 | UC-04 privacy | PASS | Nessun `riferimentoPrenotazione` (incluso `GKXCC4`) né nome di partecipante in schede ed in tutte e 12 le card dei marker. Vedi nota C1 sotto |
| TC-19 | UC-04 offline | **FAIL** | BUG-1: aprire un giorno non ancora prefetchato senza rete porta alla pagina di errore del browser |
| TC-20 | Mappa | PASS | 12 marker, numerati con il primo giorno di passaggio, tutti con etichetta accessibile |
| TC-21 | Mappa | PASS | Desktop: clic sul marker → `/giorni/2026-12-27`. Mobile: primo tocco = solo card, poi "Apri giorno 2" → dettaglio. Scheda dell'elenco sotto la mappa → giorno corretto |
| TC-22 | Mappa | PASS | "Vedi sulla mappa" → `/mappa?tappa=la-fortuna`, marker al centro (scarto < 40px) |
| TC-23 | Mappa offline | PASS | Elenco leggibile e avviso "Mappa non disponibile senza connessione" sia offline sia con le tile OSM bloccate |
| TC-24 | Card La Fortuna | **FAIL** | BUG-2: il marker 8 è coperto dal marker 10 (Monteverde), hover/tocco impossibile. Il contenuto della card, aperto via focus da tastiera, è corretto ("Arrivo sab 02/01/2027 · Partenza lun 04/01/2027", scheda giorno 8) |
| TC-25 | Card SJO | **FAIL** | BUG-2: il marker 1 è coperto dal marker 11 (Bajos del Toro) all'inquadratura iniziale; solo dopo 3 zoom il passo è eseguibile. Contenuto corretto: soggiorni 26→27/12/2026 e 08→09/01/2027 con "Apri giorno 1" e "Apri giorno 14" |
| TC-26 | Card Sierpe/Térraba | PASS | "Di passaggio: lun 28/12/2026, mer 30/12/2026" (Térraba: "mer 30/12/2026"), nessuna riga Arrivo/Partenza |
| TC-27 | Marker su touch | **FAIL** | Comportamento corretto (primo tocco = card, card dentro lo schermo, "Apri giorno N" → dettaglio, target 44px), ma la pagina `/mappa` ha scroll orizzontale: BUG-3 |
| TC-28 | Marker da tastiera | PASS | Tab raggiunge il marker, il focus apre la card (`aria-expanded=true`), Esc chiude, Invio apre il giorno |
| TC-29 | Elenco mappa offline | PASS | 16 schede complete offline, 12 marker presenti, card apribile senza rete |
| TC-60 | Trasversale mobile | **FAIL** | BUG-3: `/mappa` su iPhone 14 ha 111px di scroll orizzontale. `/giorni` e i dettagli: nessuno |
| TC-61 | Trasversale contrasto | PASS | Con `forced-colors: active` + grayscale, "2 da prenotare" e "1 da decidere" restano leggibili con icona + testo |
| A8 | UC-04 A8 (verifica aggiuntiva) | **FAIL** | BUG-4: su desktop la card dei marker esce dal bordo inferiore della mappa/viewport in 14 aperture su 12 marker (es. SJO: bordo inferiore a 814px con viewport 720px) |
| smoke TC-01…TC-06 | Regressione | PASS (12/12: 6 desktop + 6 mobile) | Due adeguamenti allo smoke, nessun bug: vedi "Modifiche allo smoke" |

**Conteggio: 22 PASS · 6 FAIL · 0 BLOCKED** (TC per progetto: 53 test Playwright passati, 7 falliti,
4 saltati per viewport non pertinente).

I FAIL sono concentrati su 4 difetti distinti: BUG-1 (offline), BUG-2 (marker sovrapposti),
BUG-3 (scroll orizzontale su `/mappa` mobile), BUG-4 (card tagliata su desktop).

## Difetti

### BUG-1 — Offline: aprire un giorno non ancora prefetchato porta alla schermata di errore (bug funzionale, alto)
TC-19, TC-19b. Vale anche per TC-62.

Riproduzione (desktop Chromium, build di produzione):
1. Aprire `http://127.0.0.1:4100/giorni` con rete attiva e attendere il caricamento.
2. Disattivare la rete (context offline / modalità aereo).
3. Scorrere l'elenco e toccare la scheda "Giorno 5, mercoledì 30/12/2026" (link mai entrato nel
   viewport mentre c'era rete).

- Atteso (UC-04 A1/CA12, vincolo "uso in viaggio"): il dettaglio si apre, le schede sono identiche all'online.
- Ottenuto: navigazione fallita, URL `chrome-error://chromewebdata/` (pagina "Non è possibile
  raggiungere il sito"). Su WebKit/iPhone il tocco non produce nulla: si resta su `/giorni`
  senza alcun messaggio.
- Screenshot: `tests/uat/report/screens/TC-19-dettaglio-offline-*.png` (catturato nel percorso riuscito),
  fallimento in `test-results/uc04-TC-19-*/test-failed-1.png`.
- Perimetro accertato: offline funzionano `/giorni` e `/mappa` (elenco + card) **se il link era già
  visibile online** (TC-19c PASS: clic offline su "Giorno 1" → dettaglio corretto); anche un semplice
  ricaricamento offline della pagina fallisce. Non è un difetto della scheda: manca una cache
  applicativa (service worker) per i documenti non ancora prefetchati.

### BUG-2 — Marker sovrapposti: card sbagliata o marker irraggiungibile (bug funzionale, alto)
TC-24, TC-25.

Riproduzione (desktop e mobile, `/mappa`, inquadratura iniziale zoom 6.4):
1. Aprire `/mappa`.
2. Portare il puntatore (o il dito) sul pallino "8" (La Fortuna / Arenal) oppure sul pallino "1"
   (San José / Alajuela).

- Atteso: si apre la card della tappa indicata dal pallino.
- Ottenuto: l'area tattile 44×44 del marker 10 (Monteverde) copre il centro del marker 8 e quella
  del marker 11 (Bajos del Toro) copre il centro del marker 1; il puntamento apre la card della
  tappa sbagliata. Playwright registra `<button … Giorno 10, Monteverde …> intercepts pointer events`
  sul marker 8 e `Giorno 11, Bajos del Toro` sul marker 1. La Fortuna è rimasta irraggiungibile con
  puntatore/tocco anche dopo tre zoom (+); apribile solo con il focus da tastiera. SJO diventa
  raggiungibile dopo tre zoom.
- Coordinate misurate (desktop 1280×720): marker 8 centro (574,308) — marker 10 centro (552,326);
  marker 1 centro (626,363) — marker 11 centro (617,342).
- Screenshot: `tests/uat/report/screens/TC-20-mappa-desktop.png`,
  `tests/uat/report/screens/TC-60-scroll-orizzontale-mappa-mobile.png` (coppie 8/10 e 11/1 visibili).
- Nota: il contenuto delle card è corretto (CA8, CA9 verificati via focus), il difetto è l'accesso al marker.

### BUG-3 — `/mappa` su smartphone ha scroll orizzontale (bug di layout/usabilità, medio)
TC-27, TC-60.

Riproduzione: aprire `/mappa` su iPhone 14 (390px) e scorrere lateralmente.
- Atteso: nessuno scroll orizzontale (TC-60, design §1.6).
- Ottenuto: `document.documentElement.scrollWidth` = 501px contro 390px di viewport (+111px).
  Elementi oltre il bordo: `LI` → `ARTICLE` della scheda giorno nell'elenco sotto la mappa
  (`grid gap-2 sm:grid-cols-2`); `/giorni`, che usa un `ol` a blocchi, non ha il problema.
- Screenshot: `tests/uat/report/screens/TC-60-scroll-orizzontale-mappa-mobile.png`.

### BUG-4 — Card del marker tagliata dal bordo inferiore su desktop (usabilità, medio)
Verifica A8 (UC-04 A8 / design §2).

Riproduzione: aprire `/mappa` su desktop 1280×720 e aprire la card di un marker qualsiasi della
metà bassa della mappa (es. San José / Alajuela, Manuel Antonio, Sierpe, Bahía Drake).
- Atteso: la card resta interamente visibile.
- Ottenuto: la card (320×416) supera il bordo inferiore della mappa e del viewport in 14 aperture
  su 12 marker (SJO: bordo inferiore 814px su 720 di viewport; Manuel Antonio 890; Sierpe 955).
  Il secondo soggiorno e la scheda del giorno restano leggibili solo scorrendo dentro la card.
- Screenshot: `tests/uat/report/screens/TC-A8-card-fuori-viewport-desktop.png`.

### BUG-5 — Attribuzione OSM sovrapposta al testo della card su mobile (usabilità, basso)
Riproduzione: `/mappa` su iPhone 14, toccare un marker.
- Ottenuto: il controllo "© OpenStreetMap contributors" si sovrappone alla riga del pernottamento
  della scheda compatta ("Alloggio a Man…" coperto).
- Screenshot: `tests/uat/report/screens/TC-21-card-mobile-mobile.png`.

## Osservazioni (non FAIL)

- **C1 confermato:** il codice di prenotazione dei voli `GKXCC4` è ancora visibile in chiaro nella
  tabella attività di `/giorni/2026-12-26`, `/giorni/2027-01-09`, `/giorni/2027-01-10`. È un difetto
  preesistente già registrato in UC-04 (conflitto C1), **fuori dal perimetro di questo UC**: le schede
  e le card ne sono pulite (TC-18 PASS).
- Orari e date mostrati dalle schede coincidono con `content/itinerary.json` in tutti i 16 giorni
  controllati, compresi i giorni di confine 26/12, 09/01 e 10/01.
- Le tile OSM non sempre si caricano in tempo nell'esecuzione automatica; il fallback testuale e
  l'elenco funzionano in entrambi i casi (TC-23, TC-23b, TC-29 PASS).

## Modifiche allo smoke (nessun bug, allineamento alla nuova regola)

- `TC-04`: l'elenco sotto la mappa non contiene più link di tappa; ora il test clicca la scheda
  giorno "Giorno 2, domenica 27/12/2026: Verso Manuel Antonio" (decisione Q2 di UC-04).
- `TC-01`: il conteggio dei `listitem` è ora limitato a `main` — su viewport mobile la barra di
  navigazione in basso aggiunge 3 voci di lista e faceva contare 19 elementi.

## Da girare al business-analyst (gap di requisiti, non bug)

1. **Offline reale.** UC-04 A1/CA12 e il vincolo di progetto danno per scontato che "i dati statici
   nel bundle" bastino: senza service worker (o precache) ogni documento non ancora scaricato è
   irraggiungibile senza rete. Serve un requisito esplicito su cosa deve essere disponibile offline
   e dopo quale prima visita (BUG-1).
2. **Densità dei marker.** UC-01/UC-04 non dicono nulla su marker sovrapposti a bassa scala di zoom
   (raggruppamento, offset, zoom minimo, ordine di sovrapposizione): oggi il comportamento è
   indeterminato e porta ad aprire la tappa sbagliata (BUG-2).
3. **Posizionamento della card su desktop.** A8 parla solo di smartphone; serve la stessa garanzia
   su puntatore (BUG-4).
