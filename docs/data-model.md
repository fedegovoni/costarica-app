# Modello dati

Fonte di verità dello schema dei file in `content/`. Un campo letto dal codice
e non documentato qui è un bug. La validazione a build time è in
`src/lib/itinerary.ts`: se un riferimento non risolve o un orario è malformato
la build fallisce, di proposito.

## `content/itinerary.json` (versionato, nessun dato personale)

```
{
  trip: {
    id, titolo,
    dataInizio, dataFine,      // ISO "AAAA-MM-GG"
    fusoOrario,                // "America/Costa_Rica"
    partecipanti: string[],    // solo nome e cognome
    fonte: Fonte
  },
  places:   Place[],
  contacts: Contact[],
  lodgings: Lodging[],
  days:     Day[]
}
```

### `Fonte`
| Campo | Tipo | Note |
| --- | --- | --- |
| `nome` | string | Nome leggibile della fonte |
| `url` | string? | Link, se pubblico |
| `raccoltoIl` | ISO date | Quando l'informazione è stata raccolta — **obbligatorio**: serve a sapere quanto è vecchia |

### `Place`
| Campo | Tipo | Note |
| --- | --- | --- |
| `id` | string | Slug stabile |
| `nome`, `regione` | string | |
| `coordinate` | `{lat, lng}` | Gradi decimali |
| `coordinateApprossimate` | boolean? | `true` finché non sono verificate |
| `descrizione` | string? | |
| `infoUtili` | `{testo, fonte}[]` | Ogni voce cita la fonte |
| `luoghiDiInteresse` | `{nome, note?}[]` | |

### `Contact`
| Campo | Tipo | Note |
| --- | --- | --- |
| `id` | string | |
| `nome` | string | |
| `ruolo` | guida / struttura / noleggio / emergenza / consolato / altro | |
| `telefono` | string? | Formato internazionale, o numero breve (`911`). Vuoto = da recuperare |
| `url`, `note` | string? | |

### `Lodging`
| Campo | Tipo | Note |
| --- | --- | --- |
| `id` | string | |
| `nome` | string | |
| `placeId` | string | Deve esistere in `places` |
| `indirizzo` | string? | |
| `statoPrenotazione` | StatoPrenotazione | |
| `riferimentoPrenotazione` | string? | Codice generico; i codici personali stanno nel file privato |
| `contattoIds` | string[] | Devono esistere in `contacts` |
| `note` | string? | Testo libero; non viene letto per gli avvisi di pagamento |
| `pagamento` | Pagamento? | Assente = nessun avviso di pagamento (UC-02 RB-C1) |

### `Pagamento` (in `Lodging.pagamento`)
| Campo | Tipo | Note |
| --- | --- | --- |
| `tipo` | `contanti` / `deposito_contanti` / `solo_carta` | |
| `importo` | number? | Totale del soggiorno (non per notte), > 0. Assente = "importo da confermare" |
| `valuta` | `"USD"` | Unico valore ammesso |
| `alternativa` | string? | Metodo alternativo ai contanti (es. `"PayPal"`). **Solo con `tipo = contanti`** |
| `nota` | string? | Testo breve mostrato con avviso e promemoria nel dettaglio, mai nella scheda |

Validazione a build time (`src/lib/itinerary.ts`): `tipo` e `valuta` nell'elenco, `importo`
numero > 0 se presente, `alternativa` con tipo diverso da `contanti` fa fallire la build.

### `Activity`
| Campo | Tipo | Note |
| --- | --- | --- |
| `id` | string | Univoco nel giorno |
| `oraInizio`, `oraFine` | `"HH:MM"`? | 24h, ora locale del Costa Rica salvo i voli |
| `titolo` | string | |
| `tipo` | spostamento / visita / tour / volo / traghetto / pasto / relax / logistica | |
| `placeId` | string? | Deve esistere in `places` |
| `note` | string? | Per i voli: qui va esplicitato il fuso |
| `statoPrenotazione` | StatoPrenotazione | |
| `riferimentoPrenotazione` | string? | |

### `Day`
| Campo | Tipo | Note |
| --- | --- | --- |
| `data` | ISO date | Univoca; i giorni coprono il periodo senza buchi |
| `numero` | int | Progressivo da 1, coerente con l'ordine delle date |
| `titolo` | string | |
| `stato` | confermato / proposta | |
| `placeIds` | string[] | Tappe toccate quel giorno, in ordine |
| `lodgingId` | string \| null | `null` = non si dorme in struttura (es. 09/01, notte in volo) |
| `contattoIds` | string[] | |
| `note` | string? | |
| `activities` | Activity[] | |

### `StatoPrenotazione`
`confermato` · `da_prenotare` · `proposta` · `non_richiesta`

## `content/private/trip-private.json` (mai versionato)

Modello in `content/trip-private.example.json`. Se il file manca, l'app builda
lo stesso e la sezione informazioni generali si degrada a modalità ridotta.

```
{
  travelers: [{
    id, nome, cognome, telefono?,
    passaporto: { numero?, scadenza?, fotoFile? },   // fotoFile = nome file in public/passaporti/
    esta?: { stato, numero? },
    note?
  }],
  voli: { compagnia?, codicePrenotazione?, passeggeriSullaPrenotazione?, tariffaPerPersona?, note? },
  noleggioAuto: {
    societa?, telefono?,
    ritiro?: { luogo?, data?, ora? }, riconsegna?: { luogo?, data?, ora? },
    numeroContratto?, assicurazione?: { compagnia?, numeroPolizza?, copertura? }, note?
  },
  assicurazioneViaggio: { compagnia?, numeroPolizza?, telefonoCentraleOperativa?, copertura?, validaDal?, validaAl?, note? }
}
```

## Regole trasversali

- Gli orari sono stringhe `"HH:MM"`, mai timestamp: un orario di viaggio è
  un'ora scritta su un biglietto, non un istante da convertire.
- I voli attraversano più fusi: l'ora indicata è quella locale dell'aeroporto
  di riferimento, e il campo `note` lo dice esplicitamente.
- Un'attività senza `oraInizio` è ammessa e viene mostrata in fondo al giorno.
- Ogni modifica ai dati va riportata anche sulla pagina Notion "Costa Rica".
