# Report UAT — Avvisi di pagamento + regressione — 25/09/2026

**Ambiente:** build di produzione locale (`next build` + `next start -p 4100`) su
`content/itinerary.json` attuale, con `content/private/trip-private.json` presente. Progetti Playwright
`desktop` (Desktop Chrome) e `mobile` (iPhone 14), più un controllo a 360px.
**Fixture** (copie isolate dell'app in una cartella temporanea, i dati reali non sono stati toccati):
- `:4101` stessa build **senza** `content/private/` (TC-46)
- `:4102` `lod-capodanno.pagamento.importo` rimosso (TC-36)
- `:4103` `pagamento` rimosso da `lod-drake`, `lod-capodanno`, `lod-sjo-2` (TC-47)

**Spec:** `tests/uat/avvisi.spec.ts` (nuova) · regressione: `tests/uat/smoke.spec.ts`, `tests/uat/uc04.spec.ts`,
`tests/uat/tc16.spec.ts`. Comando:
`UAT_BASE_URL=http://127.0.0.1:4100 UAT_NOPRIV_URL=… UAT_FX36_URL=… UAT_FX47_URL=… npx playwright test`.
Unit test `src/lib/__tests__/pagamento.test.ts`: 11/11 pass.

**Privacy:** `avvisi.spec.ts` disattiva gli screenshot e le trace automatici (`test.use({ screenshot: "off" })`).
Di `/info` sono stati catturati solo scatti della sezione "Contanti per i pernottamenti". Nei messaggi del
controllo di contrasto su `/info` compaiono solo i valori di contrasto, non il testo della pagina. Due
screenshot di fallimento automatici di `/info` generati durante la stesura della spec sono stati cancellati
da `test-results/`.

## Riepilogo — Avvisi di pagamento

| TC | Sezione | Esito | Note |
| --- | --- | --- | --- |
| TC-30 | Solo contanti a Drake | **PASS** | Avviso primo elemento sotto "Pernottamento", testo e nota esatti, icona, nessun check-in/out nell'avviso; scheda d'intestazione senza chip; `/giorni`, elenco sotto la mappa e card del marker con "Solo contanti US$197,10". Vedi U-1 (mobile: marker di Drake non toccabile) |
| TC-31 | Deposito a capodanno | **PASS** | "Deposito in contanti: US$70 — restituito al check-out"; scheda `/giorni` "Deposito contanti US$70" |
| TC-32 | Ultima notte / rientro | **PASS** | 08/01 testo + nota cassetta chiavi; `/giorni` "Contanti o PayPal US$141,25"; 09/01 e 10/01 senza avvisi, nessun campo vuoto |
| TC-33 | Promemoria giorno prima | **PASS** | 27/12, 30/12, 07/01: testi esatti, icona `CalendarClock`, "Domani" una sola volta nella pagina; in `/giorni` riga "Promemoria" separata da "Pernottamento" ("Domani: contanti US$197,10" / "US$70 (deposito)" / "US$141,25 o PayPal") |
| TC-34 | Seconda notte Drake | **PASS** | 29/12: avviso nel dettaglio, niente promemoria, scheda senza chip |
| TC-35 | Solo carta / senza avviso | **PASS** | 26/12, 30/12, 01/01, 04/01, 05/01 con "Solo carta, niente contanti: <importo del JSON>" e icona carta; nessun "carta" nelle schede; 30/12 promemoria Nani House (in cima, `CalendarClock`) e solo carta The Elements (in Pernottamento, `CreditCard`) separati; 02/01 nessun avviso; 26/12 nessun promemoria, 3 voli presenti |
| TC-36 | Importo mancante | **PASS** (fixture) | 30/12 "Domani serve contante: deposito per Nani House, importo da confermare"; 31/12 "Deposito in contanti: importo da confermare — restituito al check-out"; scheda "Deposito contanti — importo da confermare"; `/info` "almeno US$338,35", "1 importo da confermare", niente riga "di cui … deposito", presente "di cui US$141,25 pagabili con PayPal"; nessun "US$70"/"US$0"; la build passa. Anche coperto da unit test |
| TC-37 | Avvisi offline | **PASS** | (A) pagina caricata, poi offline: testo di `main` identico all'online su 27/12, 28/12, `/giorni`; `/mappa` con chip. (B) navigazione client offline home → Giorni → Giorno 2 / Giorno 3 → Mappa: tutto ok, la card di Drake (aperta via focus) ha il chip. Link raggiunti in viewport (vedi BUG-1 per il caso non prefetchato) |
| TC-38 | Nessun dato sensibile | **PASS** | Per asserzione, nessuno screenshot: riferimenti `Booking.com …` (anche solo cifre) e nomi dei partecipanti assenti da promemoria, avvisi, schede e blocco contanti; il riferimento resta nel `<code>` della card pernottamento |
| TC-39 | Leggibile senza colore | **PASS** | Scala di grigi + `forced-colors: active`: ogni avviso ha parola iniziale diversa ("Domani serve contante" / "Pagamento solo in contanti" / "Deposito in contanti" / "… o PayPal" / "Solo carta") e icona propria (`calendar-clock`/`banknote`/`credit-card`); in forced-colors bordo presente; il badge di stato resta un elemento separato con testo proprio |
| TC-45 | Totale contanti `/info` | **PASS** | "US$408,35", i due "di cui", tre righe nell'ordine atteso con data, importo e tipo; nessuna struttura "solo carta"; ultima sezione della pagina |
| TC-46 | Senza privati e offline | **PASS** | Build senza `content/private/`: blocco identico a TC-45, online e dopo navigazione offline; idem offline con il file privato |
| TC-47 | Nessun contante | **PASS** (fixture) | "Nessun pernottamento richiede contanti.", nessun "Totale", nessun "US$0". Anche coperto da unit test |

Controlli aggiuntivi (nella stessa spec):
- **Contrasto token `ambra-600`** su `/giorni`, 27/12, 28/12, 31/12, `/mappa`, `/info`: 59 testi con
  `#8a5700`, **minimo 5,40:1** (≥ 4,5); nessun elemento con il vecchio `#a86b00`. PASS.
- **360px** su 27/12, 28/12, 30/12, 08/01, `/giorni`, `/info`: nessuno scroll orizzontale; il chip
  "Contanti o PayPal US$141,25" sta su una riga. PASS.

**Totale avvisi di pagamento: 13 pass / 0 fail / 0 blocked.**

## Regressione — suite esistente (build di produzione)

50 pass, 10 fail, 6 skipped (tc16 senza fixture: 2; test condizionali di smoke: 4).

| Test | Esito | Causa |
| --- | --- | --- |
| TC-10, 11, 12, 14, 16*, 18, 20–29, 40–44, 60–62 (smoke/uc04) | PASS | *TC-16 skipped: fixture non riavviata per questo giro |
| TC-13 (`uc04.spec.ts:80`) | FAIL, desktop e mobile | Test case non aggiornato: si aspetta pernottamento 26/12 "Da prenotare"; i dati ora hanno `lod-sjo-1` Hilton Garden Inn `confermato` e l'app mostra "Confermato" |
| TC-15 (`uc04.spec.ts:105`) | FAIL, desktop e mobile | Stessa causa: 28/12 `lod-drake` Cabañas Tico Gringo `confermato`; ottenuto "Cabañas Tico GringoConfermatoSolo contanti US$197,10" |
| TC-17 (`uc04.spec.ts:113`) | FAIL, desktop e mobile | Stessa causa: 02/01 atteso "Alloggio a La Fortuna", ottenuto "Hotel Campo Verde · Confermato" |
| TC-19 (`uc04.spec.ts:170`), TC-19b (`uc04.spec.ts:452`) | FAIL, desktop e mobile | **BUG-1 noto e non risolto** (report 20/09 r2): offline, aprire un giorno non prefetchato porta a `chrome-error://chromewebdata/`. Invariato |

Con `next dev` in più falliscono TC-19c e TC-23/29 (navigazione offline): è un limite del server di
sviluppo, non si presenta con la build di produzione.

**Nessuna regressione funzionale** dovuta a token `ambra-600`, scheda del giorno, `/info` o mappa. TC-13,
TC-15 e TC-17 falliscono perché il valore atteso è vecchio: l'app coincide con `content/itinerary.json`.

## Difetti

### U-1 — [Usabilità, mobile] Il marker di Bahía Drake non si può toccare allo zoom iniziale
- **Riproduzione:** iPhone 14 (390×664), build di produzione, aprire `/mappa`, toccare il marker "3" di
  Bahía Drake.
- **Atteso:** il tocco apre la card della tappa (TC-27: target ≥ 44px raggiungibile).
- **Ottenuto:** il riquadro dell'attribuzione OSM è aperto di default
  (`maplibregl-ctrl-attrib maplibregl-compact maplibregl-compact-show`, x 161–364, y 503–527) e copre la
  metà inferiore del marker (x 225–269, y 480–524). `elementFromPoint` restituisce il marker solo al 30%
  dell'altezza; al 50%, 70% e 90% restituisce la mappa. Playwright: "`<details … maplibregl-ctrl-attrib …>`
  intercepts pointer events". Anche dopo 3 "Zoom in" il tocco non riesce. La card si apre solo con il focus
  da tastiera. Si possono comunque usare l'elenco sotto la mappa (con il chip contanti) e il marker di
  Sierpe.
- **Regressione:** sì rispetto al report 20/09 r2 (BUG-2 e BUG-5 risolti: "12 marker in cima al proprio
  centro su iPhone 14"). L'attribuzione è configurata in `src/components/MapView.tsx:168`
  (`attributionControl: { compact: true }`); da qui non si capisce quale modifica abbia spostato il marker.
  TC-27 in `uc04.spec.ts` non se ne accorge perché prova un altro marker.
- Gravità: media. Drake è proprio la tappa dove servono i contanti.
- Screenshot: `tests/uat/report/screens/TC-30-card-drake-mobile.png` (card aperta via focus).

### BUG-1 — Offline su giorno non prefetchato (noto)
Invariato rispetto al 20/09 r2, vedi quel report.

## Punti per il business-analyst
1. **TC-13, TC-15, TC-17 in `tests/uat/uat-cases.md` sono superati dai dati**: i pernottamenti del 26/12,
   28/12 e 02/01 ora sono confermati con nome (Hilton Garden Inn, Cabañas Tico Gringo, Hotel Campo Verde).
   Vanno aggiornati i valori attesi, e con loro `uc04.spec.ts:80,105,113`. Non è un bug dell'app.
2. **Hotel Campo Verde (02/01)**: la nota del pernottamento dice "addebitati dalla struttura nei 7 giorni
   prima dell'arrivo (carta o contanti)", ma il pernottamento non ha `pagamento`, quindi non compare nessun
   avviso (come si aspetta TC-35). Da decidere se serve un avviso `solo_carta` o un altro tipo.
3. Nota di Nani House nel promemoria del 30/12: "All'arrivo; il soggiorno è pagato con carta su Booking".
   Compare nello stesso giorno dell'avviso "Solo carta" di The Elements. Sono distinti per posizione,
   icona e testo, e TC-35 passa. Lo segnalo come possibile ambiguità di lettura, non come difetto.

## Osservazione di processo (privacy)
`.gitignore` contiene `tests/uat/report/*.png`, ma gli screenshot stanno in `tests/uat/report/screens/`:
il pattern non li copre (`git check-ignore` non restituisce nulla) e con un `git add` finirebbero nel
commit. Gli screenshot di questo giro contengono solo dati dell'itinerario (non sensibili) e la sezione
contanti di `/info`, ma il pattern va corretto.

## Conteggio finale
- Avvisi di pagamento (TC-30…TC-39, TC-45, TC-46, TC-47): **13 pass / 0 fail / 0 blocked**
- Regressione: **50 pass / 10 fail** (6 TC-13/15/17 per valori attesi superati + 4 TC-19/19b per BUG-1 noto),
  1 difetto di usabilità nuovo (U-1)
