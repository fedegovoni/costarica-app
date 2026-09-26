# Design system — Costa Rica

Proiezione locale su **Tailwind CSS 4**. I token vivono in
`src/app/globals.css` dentro il blocco `@theme`: si citano per nome, non si
ridefiniscono nelle singole schermate.

## Principio guida
Il contesto d'uso è ostile: sole diretto, mani bagnate, una tacca di segnale,
telefono al 12%. Ogni scelta visiva risponde a "si legge al sole, con una mano,
di fretta?".

## Colori

| Token | Valore | Uso |
| --- | --- | --- |
| `giungla-700` | `#1c4d31` | Header, marker della mappa, numeri di giorno |
| `giungla-500` | `#2f7d4f` | Azioni primarie (chiamare, vai a oggi) |
| `giungla-100` | `#dbeee1` | Sfondo dei badge "confermato" |
| `sabbia-50` | `#faf7f0` | Sfondo dell'app |
| `sabbia-100` | `#f2ead9` | Superfici secondarie, placeholder della mappa |
| `oceano-500` | `#1d6f8b` | Outline di focus, marker selezionato sulla mappa |
| `oceano-600` | `#175a72` | Link e riferimenti |
| `ambra-600` | `#8a5700` | Testo e icone di "da prenotare", dato mancante, avvisi. 5,4:1 su `ambra-100`, 6,1:1 su bianco, 5,7:1 su `sabbia-50` (era `#a86b00`: 3,9:1 / 4,4:1, sotto AA; scurito il 25/09/2026) |
| `ambra-100` | `#fdf0d5` | Sfondo degli avvisi |
| `inchiostro` | `#17211c` | Testo |

Le superfici delle schede usano `bg-white/70` sopra `sabbia-50`: contrasto
sufficiente senza bordi, che al sole si perdono.

## Tipografia
Stack di sistema. Titolo di pagina `text-xl font-semibold`; intestazioni di
sezione `text-sm font-semibold uppercase tracking-wide` in `inchiostro/50`;
corpo `text-sm`. Gli orari usano `tabular-nums`: incolonnati, si scorrono
con l'occhio.

## Regole non negoziabili

1. **Il colore non porta mai da solo un'informazione.** Ogni stato ha icona +
   testo (`StatoBadge`). Deve funzionare in bianco e nero e in forced-colors.
2. **Target tattili ≥ 44px** su qualunque elemento interattivo
   (`min-h-[44px]`), 48px per le azioni primarie.
3. **Focus sempre visibile**: outline `oceano-500` a 3px, definito globalmente.
4. **Mobile non è desktop rimpicciolito.** Le tabelle hanno una forma
   alternativa a schede sotto `sm`; la navigazione principale sta in basso,
   raggiungibile col pollice.
5. **Niente animazioni decorative.** Costano batteria e non aiutano.

## Componenti

| Componente | File | Note |
| --- | --- | --- |
| `StatoBadge` | `src/components/StatoBadge.tsx` | Icona + testo per confermato / da prenotare / proposta. `non_richiesta` non rende nulla |
| `ActivityTable` | `src/components/ActivityTable.tsx` | Tabella su `sm+`, elenco di schede sotto |
| `DayNav` | `src/components/DayNav.tsx` | Frecce + selettore; frecce inattive ai due estremi |
| `ContactList` | `src/components/ContactList.tsx` | Numero come pulsante `tel:`; "numero da recuperare" quando manca |
| `DatoRiservato` | `src/components/DatoRiservato.tsx` | Dato mascherato con mostra/nascondi; "non ancora inserito" quando manca |
| `VaiAOggi` | `src/components/VaiAOggi.tsx` | Calcola "oggi" nel fuso del viaggio lato client; non rende nulla fuori periodo |
| `MapView` | `src/components/MapView.tsx` | MapLibre client-only, marker numerati, fallback testuale |

## Nuovi componenti
Quando ne serve uno, si prova prima a comporlo con gli esistenti; se non basta,
si aggiunge qui con motivazione prima di scriverlo.

| Componente | Spec | Motivazione |
| --- | --- | --- |
| `SchedaGiorno` | `design/scheda-giorno.md` | Riassunto del giorno (data, pernottamento, spostamento, attività) identico in 4 contesti (UC-04 RB-6): senza un componente unico le quattro copie divergerebbero. Varianti `link`, `intestazione`, `compatta`. Composto da pallino numero + `StatoBadge` + icone lucide. Eccezione a RB-6: l'`intestazione` non mostra chip contanti né riga Promemoria (Federico, 25/09/2026) |
| `AvvisoPagamento` | `design/avvisi-pagamento.md` | Avviso e promemoria contanti / deposito / solo carta da `Lodging.pagamento` in dettaglio, scheda e card della mappa (UC-02 RB-C, UC-04 RB-8): 4 tipi × 2 momenti × importo sì/no, senza un punto unico i testi divergono. Forme `blocco` (pattern avviso `rounded-md bg-ambra-100 px-3 py-2 text-sm text-ambra-600`) e `chip` (anatomia e colori di `StatoBadge` "Da prenotare", icona `Banknote`). Non estende `StatoBadge`: lo stato di prenotazione e il metodo di pagamento sono concetti diversi e compaiono affiancati |

Modifiche a componenti esistenti (UC-04): `StatoBadge` accetta un conteggio
opzionale ("2 da prenotare", "1 da decidere"); `MapView` usa marker con area
tattile 44px e una card React (popup su `sm+`, pannello in basso su mobile)
al posto del popup HTML in stringa.

## Da decidere
- Tema scuro: utile la sera in auto, ma raddoppia le verifiche di contrasto.
  Non implementato.
- Un colore per tipo di attività: rischia di violare la regola 1. Non implementato.

## Decisi
- **`ambra-600` scurito a `#8a5700`** (Federico, 25/09/2026): il vecchio `#a86b00` era sotto
  AA. Si cambia solo il token in `src/app/globals.css`; ne beneficiano senza altre modifiche
  `StatoBadge` "Da prenotare", i testi "da prenotare" / "non inserita" / "da stipulare" di
  `/info`, l'avviso "dati personali non presenti" di `/info`, l'avviso offline della mappa e
  gli avvisi di pagamento. Pattern avviso unico: `bg-ambra-100 text-ambra-600`.
