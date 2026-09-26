# Avvisi di pagamento — spec di design

Riferimenti: UC-02 estensione "Avvisi di pagamento" (RB-C1…RB-C8, CA-C1…CA-C9), UC-04 RB-8
(CA13…CA15), UC-03 RB-6 (CA6…CA8), TC-30…TC-39, TC-45, TC-46. Token e componenti:
`design/design-system.md`. La parte relativa alla scheda del giorno (e quindi alla card della
mappa) sta in `design/scheda-giorno.md` §1.3 e §1.7.

## Obiettivo e contesto d'uso
Evitare di arrivare a Drake senza contanti (lì non c'è bancomat). L'avviso deve farsi notare
il **giorno prima**, quando si è ancora vicini a un bancomat, e ricordare cosa serve **al
banco**. Tre forme, una sola fonte (`Lodging.pagamento`):

| Dove | Cosa | Forma |
| --- | --- | --- |
| Dettaglio, in cima (giorno prima del check-in) | Promemoria: importo, struttura, nota | `AvvisoPagamento` `blocco` |
| Dettaglio, sezione Pernottamento (ogni notte del soggiorno) | Avviso: tipo, importo, nota | `AvvisoPagamento` `blocco` |
| Scheda del giorno (`/giorni`, sotto la mappa, card del marker) — **non** nell'intestazione del dettaglio (§2.1) | Avviso compatto (solo al check-in) e promemoria compatto | `AvvisoPagamento` `chip` |
| `/info` | Totale contanti con righe per struttura | Markup della pagina, stile delle altre sezioni |

---

## 1. Componente `AvvisoPagamento`

Registrato in `design-system.md` → "Nuovi componenti". Motivo: lo stesso dato si rende in 4
contesti con 4 tipi × 2 momenti × importo presente/assente; senza un punto unico i testi
divergono. È il minimo: una prop di forma, nessuna variante di colore aggiunta ai token.

Props (a livello di UX, i nomi li sceglie l'`implementer`): il `pagamento`, il nome della
struttura, `momento` (`stanotte` | `domani`), `forma` (`blocco` | `chip`).

I testi nascono da una funzione pura (in `src/lib/`, testabile con Vitest), non scritti nel
JSX: così dettaglio, scheda e test usano le stesse stringhe (§5).

### 1.1 Forma `blocco` (dettaglio)

```
┌──────────────────────────────────────────────┐
│ [$]  Pagamento solo in contanti: US$197,10   │  testo principale, font-semibold
│      A Drake non c'è bancomat: prelevare     │  nota (se c'è), font normale
│      prima                                   │
└──────────────────────────────────────────────┘
```

- Contenitore: `<p>` (o `<div>` con due `<p>` se c'è la nota) `flex gap-2 rounded-md px-3 py-2
  text-sm`. È **lo stesso pattern di avviso** già usato in `/info` e sotto la mappa
  (`rounded-md bg-ambra-100 px-3 py-2 text-sm text-ambra-600`), senza eccezioni: con il token
  `ambra-600` corretto (`#8a5700`, §6) il testo ambra passa AA e un solo stile di avviso vale
  per tutta l'app.
- Icona 18px `shrink-0 mt-0.5`, `aria-hidden`: il testo dice già tutto.
- Colori per tipo:

| Tipo / momento | Sfondo | Icona (lucide) | Testo e icona | Peso testo |
| --- | --- | --- | --- | --- |
| `contanti`, `deposito_contanti` — stanotte | `bg-ambra-100` | `Banknote` | `text-ambra-600` | `font-semibold` |
| `contanti`, `deposito_contanti` — domani (promemoria) | `bg-ambra-100` | `CalendarClock` | `text-ambra-600` | `font-semibold` |
| `solo_carta` — stanotte | `bg-sabbia-100` | `CreditCard` | `text-inchiostro` | `font-medium` |

  Contanti e deposito sono un'azione da preparare (ambra, "sfondo degli avvisi"); solo carta è
  un'informazione per il banco (neutro, meno peso). L'icona del promemoria (`CalendarClock`)
  è diversa da quella dell'avviso (`Banknote`): il 30/12 promemoria di Nani House e "solo
  carta" di The Elements stanno in punti diversi della pagina, con icone, sfondi e testi
  diversi (TC-35).
- Nota (RB-C7): riga sotto, `font-normal`, stesso colore del testo principale. Solo nel
  `blocco`, mai nel `chip`.
- Nessun pulsante, nessuna chiusura: l'avviso non si "archivia" (RB-C8, nessuno stato pagato).
- Forced-colors: `forced-colors:border forced-colors:border-[CanvasText]` perché lo sfondo
  sparisce; icona e testo restano.
- Nessun `role="alert"` né `aria-live`: è contenuto statico della pagina, non un evento.

### 1.2 Forma `chip` (scheda del giorno)

Stessa anatomia di `StatoBadge`: `inline-flex items-center gap-1 rounded-full px-2 py-0.5
text-xs font-semibold bg-ambra-100 text-ambra-600`, icona `Banknote` 13px `aria-hidden`.
Stessi colori del badge "Da prenotare": i due chip si distinguono per icona (`Banknote` /
`CircleDashed`) e testo, come vuole la regola 1 del design system. Solo `contanti` e `deposito_contanti`: con `solo_carta` il chip non rende nulla
(RB-C6), come `StatoBadge` con `non_richiesta`.

Il chip non va a capo al suo interno se possibile (`whitespace-nowrap` sull'importo); a 360px
"Contanti o PayPal US$141,25" sta in una riga. Il testo "importo da confermare" può andare a
capo.

---

## 2. Dettaglio giorno `/giorni/[data]`

### 2.1 Ordine della pagina

```
DayNav
SchedaGiorno (intestazione)       ← SENZA chip contanti né riga Promemoria (eccezione RB-6)
[Promemoria contanti — blocco]    ← solo il giorno prima di un check-in contanti/deposito
Day.note
ATTIVITÀ …
PERNOTTAMENTO
[Avviso di pagamento — blocco]    ← in testa alla sezione, sopra la card della struttura
┌ card struttura (nome, stato, indirizzo, riferimento, note) ┐
IL POSTO …
CONTATTI …
```

- **Promemoria**: nel gruppo `space-y-2` dell'intestazione, subito dopo la scheda e prima di
  `Day.note`. È "in cima al dettaglio" (UC-02 punto 2a) e sopra la piega su un telefono.
- **Eccezione a UC-04 RB-6** (decisione di Federico, 25/09/2026): nella variante
  `intestazione` la `SchedaGiorno` **non** mostra né il chip contanti sul pernottamento né la
  riga Promemoria. Nel dettaglio le stesse informazioni stanno già, complete di struttura e
  nota, nel promemoria in cima e nell'avviso della sezione Pernottamento: ripeterle a pochi
  pixel sarebbe rumore. È l'unico campo della scheda che cambia per variante; le varianti
  `link` e `compatta` (card della mappa) restano invariate. Dettaglio in `scheda-giorno.md`
  §1.4.
- **Avviso**: primo elemento della sezione Pernottamento, dopo l'`h2`, fuori dalla card
  bianca: così è la prima cosa che si legge al banco, e il suo sfondo non si confonde con
  quello della card.

### 2.2 Quando compare (RB-C5, RB-C6)

| Giorno | Promemoria in cima | Avviso in Pernottamento |
| --- | --- | --- |
| 26/12 | — (primo giorno, nessun giorno prima) | Solo carta, Hilton |
| 27/12 | Drake, US$197,10 + nota bancomat | — |
| 28/12 | — | Solo contanti, Drake + nota |
| 29/12 | — | Solo contanti, Drake + nota (seconda notte) |
| 30/12 | Nani House, deposito US$70 | Solo carta, The Elements |
| 31/12 | — | Deposito, Nani House |
| 01/01, 04/01, 05/01 | — | Solo carta |
| 02/01, 03/01, 06/01, 09/01, 10/01 | — | — |
| 07/01 | Kaeli, US$141,25 contanti o PayPal + nota (si dorme a Puerto Viejo) | — |
| 08/01 | — | Contanti o PayPal, Kaeli + nota |

Il promemoria dipende dal giorno di calendario successivo, non dal pernottamento di stanotte.

### 2.3 Stati

| Stato | Comportamento |
| --- | --- |
| Caricamento | Non esiste: pagina statica pre-renderizzata. |
| Offline | Identico all'online (CA-C9, TC-37): dati nel bundle. Nessun messaggio. |
| Errore | `pagamento` invalido fa fallire la build (validazione UC-02 "Dati coinvolti"): nessuno stato d'errore a runtime. |
| Importo mancante | Il posto dell'importo dice "importo da confermare" (§5). Mai un importo stimato, mai vuoto. |
| Nessun pagamento / nessun pernottamento | Nessun blocco, nessuno spazio vuoto (CA-C7). |
| Pernottamento da prenotare con `pagamento` | Entrambi: `StatoBadge` "Da prenotare" nella card, avviso sopra. Si distinguono per testo e icona. |

---

## 3. Scheda del giorno e card della mappa
Vedi `design/scheda-giorno.md` §1.3 ("Pernottamento", "Promemoria"), §1.4 e §6. Chip e
promemoria compatti stanno nelle varianti `link` (`/giorni`, elenco sotto la mappa) e
`compatta` (card del marker, che la contiene: nessun lavoro in più); non nell'`intestazione`.

---

## 4. `/info` — blocco "Contanti per i pernottamenti"

### 4.1 Posizione
Nuova `Sezione` della pagina (stesso componente locale `Sezione` di `src/app/info/page.tsx`),
titolo "Contanti per i pernottamenti", icona `Banknote`. Posizione: ultima, dopo "Numeri
utili in Costa Rica", come nell'ordine di UC-03 (punto 2f). Presente anche senza file privato
(A1, CA7, TC-46): non va dentro nessun ramo `privati ? … : …`.

### 4.2 Struttura (mobile 360px)

```
CONTANTI PER I PERNOTTAMENTI
┌───────────────────────────────────────────┐
│ Totale contanti                           │  text-sm text-inchiostro/70
│ US$408,35                                 │  text-2xl font-semibold tabular-nums
│ di cui US$70 deposito, restituito al      │  text-sm
│ check-out                                 │
│ di cui US$141,25 pagabili con PayPal      │  text-sm
│───────────────────────────────────────────│  border-t border-sabbia-100
│ lun 28/12/2026                            │  text-sm tabular-nums text-inchiostro/70
│ Cabañas Tico Gringo           US$197,10   │  font-medium · importo tabular-nums
│ solo contanti                             │  text-sm
│ gio 31/12/2026                            │
│ Nani House                       US$70    │
│ deposito, restituito al check-out         │
│ ven 08/01/2027                            │
│ 3 Min from SJO airport Kaeli  US$141,25   │
│ contanti o PayPal                         │
└───────────────────────────────────────────┘
```

- Card: `rounded-lg bg-white/70 p-3 text-sm` come le altre sezioni. Nessuno sfondo ambra: è
  un riepilogo di consultazione, non un avviso.
- **Totale in alto**: è la risposta alla domanda "quanto prelevo?". Etichetta sopra, cifra
  grande sotto.
- Righe: `<ul class="divide-y divide-sabbia-100">`, ordine di check-in. Ogni `<li>`: data
  (`dataScheda`, "lun 28/12/2026"), poi riga `flex justify-between gap-2` con nome
  (va a capo, mai troncato) e importo (`shrink-0 tabular-nums font-medium`), poi il tipo.
- Su `sm+` la stessa struttura; nessuna tabella: sono tre righe.
- Nessun elemento interattivo: niente link ai giorni (fuori richiesta).

### 4.3 Stati

| Stato | Comportamento |
| --- | --- |
| Offline / file privato assente | Identico (CA7, TC-46). |
| Importo mancante in una riga | La riga mostra "importo da confermare" al posto della cifra, in `text-ambra-600 font-medium` (come "da prenotare" / "non inserita"
nel resto di `/info`). Il totale diventa "almeno US$211,25" e sotto compare "1 importo da confermare" / "2 importi da confermare" (CA8, TC-36). |
| Riga "di cui" con importo mancante | La riga "di cui" relativa si omette; la riga della struttura dice già "importo da confermare". |
| Nessun pernottamento con contanti | La sezione resta con il testo "Nessun pernottamento richiede contanti." (non si nasconde: sparire in silenzio sembrerebbe un errore). |

---

## 5. Testi dell'interfaccia

Importo: `US$` + formato italiano, decimali solo se non interi: "US$197,10", "US$70",
"US$1.234,50".

**Avviso nel dettaglio** (RB-C2)

| Caso | Testo |
| --- | --- |
| contanti | "Pagamento solo in contanti: US$197,10" |
| contanti + alternativa | "Pagamento in contanti (USD) o PayPal: US$141,25" |
| deposito | "Deposito in contanti: US$70 — restituito al check-out" |
| solo carta | "Solo carta, niente contanti: US$195,90" |
| importo mancante | stesso testo con "importo da confermare" al posto della cifra, es. "Pagamento solo in contanti: importo da confermare" |

**Promemoria nel dettaglio** (RB-C5)

| Caso | Testo |
| --- | --- |
| contanti | "Domani serve contante: US$197,10 per Cabañas Tico Gringo" |
| contanti + alternativa | "Domani: US$141,25 in contanti (USD) o PayPal per 3 Min from SJO airport Kaeli" |
| deposito | "Domani serve contante: deposito di US$70 per Nani House, restituito al check-out" (approvato, D3) |
| importo mancante | "Domani serve contante per Cabañas Tico Gringo: importo da confermare" / "Domani: contanti (USD) o PayPal per {struttura}, importo da confermare" / "Domani serve contante: deposito per {struttura}, importo da confermare" |

Il nome `alternativa` ("PayPal") viene dal dato: i testi sopra usano il valore del campo.

**Scheda**: vedi `design/scheda-giorno.md` §6.

**`/info`**

| Chiave | Testo |
| --- | --- |
| Titolo sezione | "Contanti per i pernottamenti" |
| Etichetta totale | "Totale contanti" |
| Totale incompleto | "almeno US$211,25" + "1 importo da confermare" / "{N} importi da confermare" |
| Di cui deposito | "di cui US$70 deposito, restituito al check-out" |
| Di cui alternativa | "di cui US$141,25 pagabili con PayPal" |
| Tipo riga | "solo contanti" / "deposito, restituito al check-out" / "contanti o PayPal" |
| Importo mancante | "importo da confermare" |
| Vuoto | "Nessun pernottamento richiede contanti." |

---

## 6. Accessibilità
- **Mai solo colore** (TC-39): ogni tipo ha una parola diversa ("solo in contanti", "o
  PayPal", "Deposito", "Solo carta") e un'icona; il promemoria comincia con "Domani".
- **Contrasto** (token `ambra-600` = `#8a5700`, vedi `design-system.md`): testo e icone
  `ambra-600` su `ambra-100` 5,4:1; su bianco 6,1:1 (AA per testo piccolo). "Solo carta":
  `inchiostro` su `sabbia-100` > 12:1.
- Icone `aria-hidden`; nessuna informazione solo nell'icona.
- Ordine di lettura = ordine visivo: promemoria subito dopo la scheda d'intestazione (`h1`);
  avviso subito dopo l'`h2` "Pernottamento". Nessun elemento focusabile aggiunto.
- `/info`: il totale è un `<p>` preceduto dalla sua etichetta nel DOM (non affidato alla
  posizione), le righe sono un `<ul>`.
- Target tattili: nessun nuovo elemento interattivo.

## 7. Assunzioni (per `business-analyst`)
- Testi con importo mancante per alternativa e deposito: estensione di RB-C3 ("importo da
  confermare" al posto della cifra).
- La nota compare anche nel promemoria del dettaglio (RB-C7 la ammette: "accompagna l'avviso e
  il promemoria nel dettaglio").
- Righe "di cui" con importo mancante omesse.
- Blocco vuoto in `/info` mostrato con testo, non nascosto.

## 8. Decisioni di Federico (25/09/2026)
- **D1** — Nessun chip né riga Promemoria nella scheda d'intestazione del dettaglio (eccezione
  a UC-04 RB-6, §2.1). La card della mappa li mantiene.
- **D2** — `ambra-600` scurito a `#8a5700` ovunque; gli avvisi tornano al testo ambra (§1.1).
- **D3** — Testo del promemoria per il deposito approvato (§5).
