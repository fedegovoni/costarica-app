# Scheda del giorno — spec di design (UC-04)

Riferimenti: `docs/use-cases/UC-04-scheda-riassuntiva-giorno.md` (regole RB-1…RB-8, CA1…CA15;
contanti: `design/avvisi-pagamento.md`),
UC-01 (mappa), UC-02 (dettaglio). Token e componenti: `design/design-system.md`.

## Obiettivo e contesto d'uso
Una sola scheda che dice in tre secondi, al sole e con una mano: **che giorno è, dove
dormo, da dove a dove vado, cosa c'è in programma, cosa manca da prenotare**. Si impara a
leggerla una volta e si ritrova identica in quattro posti:

| Contesto | Variante | Interattiva? |
| --- | --- | --- |
| Indice `/giorni` (16 righe) | `link` | Tutta la scheda porta a `/giorni/<data>` |
| Intestazione di `/giorni/[data]` | `intestazione` | No (è la testata della pagina) |
| Elenco sotto la mappa (16 righe) | `link` | Come `/giorni` |
| Card del marker sulla mappa | `compatta` | No; i link stanno nella card che la contiene |

Nessuna variante cambia i campi (RB-6): cambiano solo spaziatura e ruolo dell'elemento.
**Unica eccezione** (Federico, 25/09/2026): l'`intestazione` non mostra chip contanti né riga
Promemoria, perché il dettaglio li mostra già estesi (§1.4, `design/avvisi-pagamento.md` §2.1).

---

## 1. Componente `SchedaGiorno`

Nuovo componente, registrato in `design-system.md` → "Nuovi componenti". Composto con ciò
che esiste: pallino del numero (stesso pattern di oggi in `/giorni` e sulla mappa),
`StatoBadge`, icone `lucide-react`, superficie `bg-white/70 rounded-lg`.

### 1.1 Anatomia (mobile, 360px, variante `link`)

```
┌──────────────────────────────────────────────┐
│ (5)  GIORNO 5 · mer 30/12/2026      [Oggi]    │  riga intestazione
│      Da Drake a Uvita via Sierpe   [Proposta] │  titolo del giorno
│──────────────────────────────────────────────│
│ [B] Cabinas El Tucán        [o Da prenotare] │  Pernottamento
│ [R] Bahía Drake → Dominical / Dominicalito / │  Spostamento
│     Uvita                                    │
│     via Sierpe, Térraba                      │
│     [auto] auto  [nave] barca                │
│ [L] 07:30 Colazione e check-out              │  Attività (max 3)
│     14:00 Spiaggia di Uvita                  │
│     Cena a Dominical…                        │
│     +2 altre                                 │
│     [o 2 da prenotare] [* 1 da decidere]     │
└──────────────────────────────────────────────┘
```
([B] `BedDouble`, [R] `Route`, [L] `ListChecks`; dati del wireframe illustrativi)

### 1.2 Struttura

- Contenitore: `<article>` `rounded-lg bg-white/70 p-3` (`compatta`: `p-2`), `relative`.
- **Intestazione** (`<header>`):
  - pallino numero: `grid h-8 w-8 place-items-center rounded-full bg-giungla-700 text-xs
    font-bold text-white`, `aria-hidden` (il numero è già nel testo accanto);
  - riga data: "Giorno 5 · mer 30/12/2026" (`intestazione`: "Giorno 5 di 16 · mer
    30/12/2026") in `text-sm font-semibold tabular-nums text-inchiostro`. La data è il dato
    di orientamento principale: niente opacità ridotta. Formato RB-1: giorno della
    settimana a 3 lettere minuscole + `gg/mm/aaaa`;
  - titolo del giorno: `font-medium` (`intestazione`: `<h1 class="text-xl font-semibold">`),
    va a capo, mai troncato;
  - badge: `StatoBadge stato="proposta"` se `Day.stato = proposta`; chip "Oggi" (§1.5).
    I badge stanno a destra della riga data su `sm+`, sotto il titolo in `flex-wrap` su
    mobile.
- **Corpo**: `<dl>` a righe etichettate, `mt-2 space-y-2` (`compatta`: `mt-1 space-y-1`).

| Riga (`dt`) | Icona lucide | Valore (`dd`) |
| --- | --- | --- |
| Promemoria (solo il giorno prima di un check-in con contanti) | `CalendarClock` | `AvvisoPagamento chip` "Domani: …" (§1.3) |
| Pernottamento | `BedDouble` (già usata nel dettaglio) | `Lodging.nome` `font-medium` + `StatoBadge` + `AvvisoPagamento chip` al check-in |
| Spostamento | `Route` | "Origine → Destinazione"; sotto "via …" e i mezzi |
| Attività | `ListChecks` | fino a 3 voci, "+K altre", contatori |

- Griglia del `dl`:
  - **mobile (< `sm`)**: `grid-cols-[1.25rem_1fr] gap-x-2`. Il `dt` mostra solo l'icona
    (18px, `text-inchiostro/70`) e contiene il testo dell'etichetta in `sr-only`. Su 360px
    una colonna etichette da 8rem lascerebbe troppo poco ai nomi delle strutture; i valori
    sono autoesplicativi (nome + stato, freccia, orari).
  - **`sm+`**: `grid-cols-[1.25rem_8rem_1fr]`: icona + etichetta visibile
    (`text-xs font-semibold uppercase tracking-wide text-inchiostro/70`) + valore. È la
    "riga di tabella" della richiesta.
- Tutti i valori `text-sm text-inchiostro`; testo secondario (via, "+K altre") in
  `text-inchiostro/70`. **Nella scheda nessun testo sotto `/70`**: `/50` su `bg-white/70` al
  sole non basta.

### 1.3 Contenuto delle righe

**Pernottamento** (RB-2, A3, A7)
- Con struttura: nome (va a capo, non troncato) + `StatoBadge` dello stato. "Da prenotare"
  resta il badge esistente (icona `CircleDashed` + testo, `ambra`): è l'informazione più
  importante della riga, quindi il badge non si nasconde mai, neanche nella `compatta`.
- 09/01: "Nessun pernottamento — notte in volo". 10/01: "Nessun pernottamento — rientro".
  In `text-inchiostro/70`, senza badge.
- `lodgingId` presente ma struttura non trovata (non dovrebbe accadere: la validazione a
  build time lo impedisce): "Pernottamento da definire" con `StatoBadge da_prenotare`.
- **Mai** `riferimentoPrenotazione`, indirizzo, telefono.
- **Contanti al check-in** (RB-8, `design/avvisi-pagamento.md`): solo nella **prima notte**
  del soggiorno e solo per `contanti` / `deposito_contanti`, dopo il `StatoBadge` nello stesso
  `flex-wrap`, un `AvvisoPagamento chip`: "Solo contanti US$197,10", "Contanti o PayPal
  US$141,25", "Deposito contanti US$70". Notti successive (29/12) e `solo_carta`: niente chip
  (CA15). Presente nelle varianti `link` e `compatta` (card della mappa inclusa); **assente
  nell'`intestazione`** (eccezione a RB-6, §1.4).

**Promemoria** (RB-8) — riga del `dl` a sé, **prima** di Pernottamento, solo il giorno prima
di un check-in con contanti o deposito (27/12, 30/12, 07/01), ovunque si dorma quella notte.
- `dt`: icona `CalendarClock`, etichetta "Promemoria" (`sr-only` sotto `sm`, come le altre).
- `dd`: `AvvisoPagamento chip` con testo che comincia sempre con "Domani:" (CA14), così non si
  confonde con il pernottamento di stanotte che sta nella riga sotto.
- Niente nome della struttura né nota: stanno nel promemoria esteso del dettaglio (RB-C7).
- È la prima riga perché è l'unica azione da fare **oggi** (prelevare).
- Varianti `link` e `compatta`; **assente nell'`intestazione`** (§1.4).

**Spostamento** (RB-3, A4, A5)
- Riga 1: "Origine → Destinazione". La freccia è `aria-hidden`, seguita da `<span
  class="sr-only">verso</span>`. I nomi delle tappe vanno a capo, mai troncati.
- Un capo mancante con voli: "3 voli → San José / Alajuela (aeroporto SJO)";
  "San José / Alajuela (aeroporto SJO) → 2 voli". Entrambi mancanti: "2 voli".
- Origine = destinazione: "Nessuno spostamento: resti a Bahía Drake" (senza freccia, senza
  riga mezzi).
- Nessun capo e nessun volo: "Nessuno spostamento".
- Riga 2 (se c'è): "via Sierpe, Térraba" in `text-inchiostro/70`.
- Riga 3 (se c'è): mezzi, `flex flex-wrap gap-x-3`, ognuno icona 16px + etichetta
  `text-xs`: `Car` "auto", `Ship` "barca", `Plane` "volo". Ordine fisso: auto, barca,
  volo. Solo i tipi presenti, una volta sola.
- Niente km né durate (Q3).

**Attività** (RB-4, A6)
- Fino a 3 voci, una per riga, `truncate` a fine riga. Voce con orario: `<span
  class="tabular-nums font-medium inline-block w-12">07:30</span>` + titolo; senza orario:
  solo titolo, allineato a sinistra senza colonna vuota (non si inventa "—:—").
- Nessun orario di fine nel riassunto: l'intervallo completo sta nella tabella di UC-02.
- Le voci troncate hanno il titolo completo nell'attributo `title` (desktop) e restano
  complete nel dettaglio: la scheda è un indice, non la fonte.
- "+2 altre" (`text-xs text-inchiostro/70`) se oltre 3; "+1 altra" al singolare.
- Nessuna voce ammessa: "Solo trasferimento" o "Solo voli". Zero attività nel giorno:
  "Nessuna attività pianificata" (stesso testo di `ActivityTable`).
- Contatori, riga a sé sotto le voci (`flex flex-wrap gap-2 mt-1`), solo se > 0:
  `StatoBadge` con conteggio → "2 da prenotare" (`CircleDashed`, ambra), "1 da decidere"
  (`Lightbulb`, sabbia/oceano). Vedi §4 per l'estensione di `StatoBadge`.

### 1.4 Varianti

| | `link` | `intestazione` | `compatta` |
| --- | --- | --- | --- |
| Elemento titolo | `<h2>` (in `/giorni` e sotto la mappa) | `<h1>` | `<h3>` |
| Riga data | "Giorno N · data" | "Giorno N di 16 · data" | "Giorno N · data" |
| Padding | `p-3` | `p-3` | `p-2`, `dl` `space-y-1` |
| Interazione | stretched link (§1.6) | nessuna | nessuna |
| Chip contanti e riga Promemoria (RB-8) | sì | **no** (eccezione a RB-6) | sì |

Nella variante `intestazione` la scheda **sostituisce** l'attuale blocco "Giorno N di M ·
data" + h1 + banner "Giornata proposta, ancora da confermare" (il `StatoBadge proposta`
nella scheda lo rende superfluo). `Day.note`, se presente, resta subito sotto la scheda
come oggi (`text-sm text-inchiostro/70`). Ordine della pagina: `DayNav` → scheda →
promemoria contanti esteso (se c'è) → note → Attività → Pernottamento (con avviso di
pagamento in testa) → Il posto → Contatti (UC-02, `design/avvisi-pagamento.md` §2.1).

**Eccezione a UC-04 RB-6** (decisione di Federico, 25/09/2026): nell'`intestazione` la scheda
omette chip contanti e riga Promemoria. Il dettaglio li mostra già in forma estesa (promemoria
in cima, avviso in testa alla sezione Pernottamento, con struttura e nota): ripeterli nella
scheda a pochi pixel sarebbe un doppione. È l'unico campo che dipende dalla variante.

### 1.5 Stato "oggi"
- Calcolato **lato client** nel fuso del viaggio, come `VaiAOggi` (stessa logica, nessun
  nuovo meccanismo): a build time la data sarebbe congelata.
- Sulla scheda di oggi: chip `inline-flex items-center gap-1 rounded-full bg-giungla-500
  px-2 py-0.5 text-xs font-medium text-white` con icona `CalendarCheck` + testo "Oggi", e
  `ring-2 ring-giungla-500` sul contenitore. Icona + testo: funziona senza colore.
- Variante `link`: `aria-current="date"` sul link.
- Server render e prima idratazione: nessun chip (come `VaiAOggi`); il chip compare dopo.
  Accettato il piccolo reflow su un solo elemento.
- Fuori periodo: nessuna scheda è "oggi"; nulla cambia. In `/giorni` resta `VaiAOggi`
  sopra l'elenco (che già non rende nulla fuori periodo).

### 1.6 Interazione della variante `link`
- Pattern **stretched link**: il link è il testo della riga data+titolo, con
  `after:absolute after:inset-0 after:rounded-lg`, così tutta la scheda è toccabile ma il
  contenuto resta testo normale per gli screen reader (un link che avvolge tutta la scheda
  avrebbe come nome accessibile l'intero riassunto).
- Nome accessibile del link: "Giorno 5, mercoledì 30/12/2026: <titolo>" (data estesa per
  la lettura vocale; visivamente resta il formato breve).
- Focus: contorno globale `oceano-500` 3px portato sul contenitore con
  `has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-oceano-500`.
- Hover (puntatore): `hover:bg-white`. Nessuna transizione.
- Target: l'intera scheda (alta ≥ 120px). Dentro la scheda **nessun altro elemento
  interattivo** (niente link annidati: la mappa della tappa è nel dettaglio).
- Contenitore dell'elenco: `<ol>` `space-y-2` in `/giorni`; `grid gap-2 sm:grid-cols-2`
  sotto la mappa (come oggi).

### 1.7 Stati della vista dati
| Stato | Comportamento |
| --- | --- |
| Caricamento | Non esiste: dati nel bundle statico, pagina pre-renderizzata. |
| Offline | Identico all'online (A1, CA12). Nessun avviso sulla scheda. |
| Errore | Dati invalidi fanno fallire la build (validazione di `itinerary.ts`): nessuno stato d'errore a runtime. |
| Dato mancante | Ogni riga ha un testo di ripiego (§1.3); mai una riga vuota, mai una riga nascosta. |
| Non prenotato | Badge "Da prenotare" sul pernottamento + contatori nel riassunto. |
| Contanti senza importo | Chip "Contanti — importo da confermare" (idem "Contanti o PayPal — …", "Deposito contanti — …"); promemoria "Domani: contanti — importo da confermare". Mai una cifra inventata. |
| Giorno proposta | `StatoBadge proposta` in intestazione. Nessun'altra differenza visiva (niente opacità ridotta: un giorno proposto va letto bene come gli altri). |
| Oggi | §1.5. |

---

## 2. Card della tappa sulla mappa

Contenuto della card aperta da un marker (UC-01 passo 5, UC-04 passo 3). Contiene la
`SchedaGiorno` `compatta` ma non è un nuovo componente del design system: è il contenuto
del popup di `MapView`.

### 2.1 Struttura

```
┌───────────────────────────────────────┐
│ La Fortuna                        [✕] │  h2 nome tappa  (✕ solo su mobile)
│ Alajuela · Zona Nord                  │  regione, text-xs /70
│───────────────────────────────────────│
│ Arrivo sab 02/01/2027                 │  un blocco per soggiorno
│ Partenza lun 04/01/2027               │
│ [ Apri giorno 8  › ]                  │  pulsante-link ≥ 44px
│───────────────────────────────────────│
│ ┌ SchedaGiorno compatta (giorno 8) ─┐ │
│ └───────────────────────────────────┘ │
└───────────────────────────────────────┘
```

- **Soggiorni** (RB-5), in ordine di data. Ogni soggiorno: "Arrivo *data*" e "Partenza
  *data*" (formato RB-1, `tabular-nums`) su due righe su mobile, su una sola ("Arrivo … ·
  Partenza …") da `sm`. Sotto, il link "Apri giorno N" dove N è il giorno di arrivo.
  - Più soggiorni (San José/Alajuela): due blocchi separati da `border-t border-sabbia-100`,
    ciascuno col suo "Apri giorno N" (1 e 14). CA9.
  - Tappa di passaggio (Sierpe, Térraba): una riga "Di passaggio: lun 28/12/2026, mer
    30/12/2026", poi un link "Apri giorno N" per ciascuna data, affiancati in `flex-wrap`.
    Nessuna riga Arrivo/Partenza. CA10.
- **Link "Apri giorno N"**: `inline-flex min-h-[44px] items-center gap-1 rounded-md
  bg-giungla-500 px-3 font-medium text-white` + `ChevronRight` (azione primaria della
  card). Con più link nella stessa card, il primo è pieno, gli altri `bg-white
  text-oceano-600 underline` con la stessa altezza.
- **Scheda**: `SchedaGiorno compatta` del giorno del marker (primo giorno in cui la tappa è
  toccata, UC-01), dentro la card, su `bg-sabbia-50` per staccarla dal fondo bianco della
  card. Non è un link: la navigazione è solo sui pulsanti "Apri giorno N".
- Card: `bg-white rounded-lg shadow p-3 text-inchiostro`, larghezza
  `w-[min(20rem,calc(100vw-2rem))]`. Contenuto renderizzato con React dentro il popup
  (non più HTML in stringa), così riusa `SchedaGiorno` ed eredita i token Tailwind invece
  dei colori scritti a mano.

### 2.2 Posizionamento (A8: sempre interamente visibile)
- **`sm+`**: popup MapLibre ancorato al marker, ancoraggio automatico (MapLibre sceglie il
  lato che sta nel contenitore). Altezza massima `max-h-[min(26rem,calc(65dvh-2rem))]` con
  scroll verticale interno. Nessuno scroll orizzontale.
- **< `sm`**: la card non è un popup sul marker ma un **pannello agganciato al fondo della
  mappa** (`absolute inset-x-2 bottom-2`, `max-h-[70%]` del contenitore, scroll interno).
  Un popup alto 300px su una mappa alta 350px uscirebbe dal bordo. All'apertura la mappa si
  sposta **senza animazione** (`duration: 0`) per tenere il marker nella metà superiore,
  visibile sopra il pannello.
- Chiusura su mobile: pulsante `X` 44×44 in alto a destra, `aria-label="Chiudi scheda della
  tappa"`.

### 2.3 Marker
- Area tattile **44×44** trasparente, con dentro il pallino visibile da 32px (stile attuale:
  `bg-giungla-700`, bordo bianco 2px, numero bianco bold). Oggi il marker è 32px: sotto il
  minimo di RB-7.
- Marker selezionato (card aperta): pallino 40px e bordo `oceano-500` 3px al posto del
  bianco. La selezione è anche nello stato ARIA (`aria-expanded="true"`), non solo visiva.
- `aria-label`: "Giorno 8, La Fortuna: mostra la scheda della tappa".
- `aria-controls` punta alla card quando è aperta.

### 2.4 Interazione
Il tipo di input si decide **dall'evento** (`pointerType` del `pointerdown`), non da una
media query: i portatili touch hanno entrambi.

| Input | Apre la card | Porta al giorno | Chiude la card |
| --- | --- | --- | --- |
| Mouse | `mouseenter` sul marker | clic sul marker → `/giorni/<data del marker>`; clic su "Apri giorno N" | uscita dal marker **e** dalla card dopo 300 ms (tempo per arrivare ai link della card); `Esc`; hover su un altro marker |
| Touch | primo tocco sul marker, **senza navigare** (A2, CA11) | tocco su "Apri giorno N" | tocco sulla mappa fuori dalla card; `X`; tocco su un altro marker (la card passa all'altro). Un secondo tocco sullo stesso marker non fa nulla |
| Tastiera | focus sul marker (`Tab`) | `Invio`/`Spazio` sul marker (come il clic) | `Esc` (il focus resta sul marker); il focus passa a un altro marker |

- Con la tastiera, `Tab` percorre i marker nell'ordine dell'itinerario. I giorni degli altri
  soggiorni (es. giorno 14 di San José) si raggiungono dall'elenco sotto la mappa, che ha
  tutti i 16 giorni: non si costruisce una trappola di focus dentro la mappa.
- La card è un pannello informativo non modale: nessun `role="dialog"`, nessun blocco del
  focus. Ha `role="region"` e `aria-label="Tappa La Fortuna"`.
- Una sola card aperta alla volta.
- Nessuna transizione né dissolvenza all'apertura o chiusura.

### 2.5 Offline
- Marker, card e schede non dipendono dalla rete (CA12): funzionano identici.
- Tile mancanti: fondo `sabbia-100` (come oggi) e avviso sotto la mappa, testo aggiornato
  perché l'elenco ora è di giorni:
  > "Mappa non disponibile senza connessione: l'elenco dei giorni qui sotto funziona lo
  > stesso."

  Stile invariato (`bg-ambra-100 text-ambra-600`, testo, nessuna icona di errore); con il
  token `ambra-600` = `#8a5700` il testo misura 5,4:1.

---

## 3. Pagine toccate

### 3.1 `/giorni`
Intestazione e `VaiAOggi` invariati. L'elenco diventa `<ol>` di 16 `SchedaGiorno link`
(titolo come `<h2>`). Sparisce l'emoji 🛏️ attuale: il pernottamento usa l'icona
`BedDouble` della scheda (le emoji rendono diversamente su ogni sistema e non seguono il
colore del testo).

### 3.2 `/giorni/[data]`
Vedi §1.4. `DayNav` resta sopra la scheda, invariato.

### 3.3 `/mappa`
- Testo introduttivo aggiornato: "Ogni pallino è una tappa, numerata con il primo giorno in
  cui ci si passa. Toccalo per vedere quando si arriva e quando si riparte."
- Sezione sotto la mappa: titolo "Giorni del viaggio" (al posto di "Tappe in ordine di
  visita"), `<ol class="grid gap-2 sm:grid-cols-2">` di 16 `SchedaGiorno link`, stesse di
  `/giorni` (Q2).

## 4. Componenti esistenti modificati
- **`StatoBadge`**: nuova prop opzionale di conteggio. Con conteggio il testo diventa
  "N da prenotare" (`da_prenotare`) / "N da decidere" (`proposta`); icona e colori
  invariati. Senza conteggio nulla cambia.
- **`MapView`**: marker 44px, card React al posto del popup HTML, interazione §2.4,
  pannello su mobile, testo dell'avviso offline.

## 5. Accessibilità — riepilogo
- Contrasto: valori in `inchiostro` pieno; secondari in `inchiostro/70`. Badge "Da prenotare"
  e chip contanti: `ambra-600` (`#8a5700`) su `ambra-100` = 5,4:1 (con il vecchio `#a86b00`
  era 3,9:1, sotto AA). Nessuna informazione solo nel colore: stati con
  icona + testo, oggi con "Oggi", marker selezionato con `aria-expanded` e dimensione.
- Semantica: `article` > `header` + `dl`/`dt`/`dd`; etichette `dt` sempre presenti (visibili
  da `sm`, `sr-only` sotto). Freccia dello spostamento letta come "verso".
- Ordine di focus: `/giorni` → `VaiAOggi`, poi una tappa di focus per scheda. Mappa →
  controlli zoom, marker in ordine di itinerario, poi l'elenco.
- Target: schede intere; marker 44×44; "Apri giorno N" e `X` ≥ 44px.
- Forced-colors: il `ring` di "oggi" e il bordo del marker selezionato diventano
  `CanvasText`; restano il chip testuale e l'attributo ARIA.

## 6. Testi dell'interfaccia
| Chiave | Testo |
| --- | --- |
| Riga data | "Giorno {N} · {ggg gg/mm/aaaa}" / "Giorno {N} di {M} · …" |
| Oggi | "Oggi" |
| Senza pernottamento | "Nessun pernottamento — notte in volo" / "Nessun pernottamento — rientro" |
| Pernottamento mancante | "Pernottamento da definire" |
| Nessuno spostamento | "Nessuno spostamento: resti a {tappa}" / "Nessuno spostamento" |
| Voli | "{N} voli" / "1 volo" |
| Via | "via {tappe}" |
| Mezzi | "auto", "barca", "volo" |
| Altre attività | "+{K} altre" / "+1 altra" |
| Solo trasferimenti | "Solo trasferimento" / "Solo voli" |
| Nessuna attività | "Nessuna attività pianificata" |
| Contatori | "{N} da prenotare", "{N} da decidere" |
| Contanti al check-in | "Solo contanti US${importo}" / "Contanti o {alternativa} US${importo}" / "Deposito contanti US${importo}"; senza importo "… — importo da confermare" |
| Promemoria | "Domani: contanti US$197,10" / "Domani: contanti US$141,25 o PayPal" / "Domani: contanti US$70 (deposito)"; senza importo "Domani: contanti — importo da confermare" |
| Promemoria, etichetta | "Promemoria" |
| Card: soggiorno | "Arrivo {data}" · "Partenza {data}" |
| Card: passaggio | "Di passaggio: {date}" |
| Card: azione | "Apri giorno {N}" |
| Card: chiudi | aria-label "Chiudi scheda della tappa" |
| Avviso offline mappa | "Mappa non disponibile senza connessione: l'elenco dei giorni qui sotto funziona lo stesso." |

## 7. Assunzioni (per `business-analyst` / `implementer`)
- Il formato data RB-1 ("sab 26/12/2026") non esiste in `src/lib/format.ts`: serve un nuovo
  formattatore; la forma estesa per il nome accessibile riusa i nomi dei giorni esistenti.
- "1 volo" al singolare e "+1 altra" al singolare: estensione ovvia di RB-3/RB-4.
- Il link "Apri giorno N" di un soggiorno punta al giorno di **arrivo**.
