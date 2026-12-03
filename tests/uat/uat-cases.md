# Test case UAT — app di viaggio Costa Rica

Formato `TC-XX`. Esiti ammessi: **PASS** / **FAIL** / **BLOCKED**.
I test girano in locale su `content/itinerary.json` e, se presente, su
`content/private/trip-private.json`. Nessuno screenshot deve contenere dati
personali reali.

## Sezione Giorni (UC-02)

| ID | Titolo | Passi | Atteso |
| --- | --- | --- | --- |
| TC-01 | Elenco completo dei giorni | Aprire `/giorni` | Sono elencati tutti i giorni dal 26/12 al 10/01, numerati progressivamente, senza buchi né duplicati |
| TC-02 | Navigazione avanti/indietro | Da un giorno centrale usare le frecce | Si passa al giorno adiacente; sul primo e sull'ultimo la freccia corrispondente è inattiva |
| TC-03 | Ordine delle attività | Aprire un giorno con più attività | Le attività sono in ordine di ora di inizio; quelle senza orario compaiono in fondo, non scompaiono |
| TC-04 | Salto a un giorno lontano | Usare il selettore "Salta a un giorno" | Si arriva al giorno scelto |
| TC-05 | Giorno con pernottamento non prenotato | Aprire un giorno con alloggio `da_prenotare` | Lo stato "Da prenotare" è visibile con icona + testo, non solo con il colore |
| TC-06 | Giorno senza pernottamento | Aprire il 09/01 | È indicato esplicitamente che non c'è pernottamento (si dorme in volo), non un vuoto |
| TC-07 | Giorno di confine con più fusi | Aprire il 26/12 | I tre voli sono elencati con i rispettivi orari e una nota sul fuso |
| TC-08 | Rientro a cavallo della mezzanotte | Aprire 09/01 e 10/01 | Il volo ATL → CDG del 09/01 e l'arrivo del 10/01 sono coerenti tra i due giorni |
| TC-09 | Contatti del giorno | Aprire il 28/12 | Il contatto della guida del tour Corcovado (Pacheco Tours) e quello della struttura (Cabañas Tico Gringo) sono presenti e sono link `tel:` |

## Scheda riassuntiva del giorno (UC-04)

| ID | Titolo | Passi | Atteso |
| --- | --- | --- | --- |
| TC-10 | Schede nell'elenco giorni | Aprire `/giorni` | 16 schede; ognuna ha numero, data "ggg gg/mm/aaaa" (es. "sab 26/12/2026"), pernottamento con stato, spostamento, riassunto attività |
| TC-11 | Spostamento con tappe intermedie | Leggere la scheda del 29/12 | "Bahía Drake → Dominical / Dominicalito / Uvita", "via Sierpe", mezzi auto e barca con icona + testo |
| TC-12 | Giorno senza spostamento | Leggere la scheda del 28/12 | "Nessuno spostamento: resti a Bahía Drake", non una riga vuota |
| TC-13 | Confine: 26/12 con tre voli | Leggere la scheda del 26/12 | Spostamento "3 voli → San José / Alajuela (aeroporto SJO)"; riassunto con "Immigrazione e bagagli a SJO (~45')" (senza orario) e nessun volo; pernottamento "Confermato" con icona + testo |
| TC-14 | Confine: rientro 09/01 → 10/01 | Leggere le schede del 09/01 e del 10/01 | 09/01: "Nessun pernottamento — notte in volo", spostamento "San José / Alajuela (aeroporto SJO) → 2 voli". 10/01: "Nessun pernottamento — rientro", spostamento "2 voli", riassunto "Solo voli". Nessun errore né campo vuoto |
| TC-15 | Giorno con dati incompleti | Leggere la scheda del 29/12 | Unico orario nel riassunto "07:15" (tour Isla del Caño); "Pranzo a Drake (~45')" senza orario inventato; "2 da prenotare" (tour e barca); pernottamento "Cabinas La Parcela" |
| TC-16 | Troncamento del riassunto | In una copia di test di `itinerary.json`, aggiungere a un giorno una 4ª e 5ª attività di tipo `visita`; aprire `/giorni` | Si vedono 3 voci e "+2 altre"; titoli lunghi troncati su una riga senza scroll orizzontale. *Nessun giorno reale supera oggi 3 voci: serve la fixture* |
| TC-17 | Scheda nel dettaglio | Aprire `/giorni/2027-01-02` | In testa c'è la scheda con "sab 02/01/2027", pernottamento "Airbnb a Curubandé (prenotato da un compagno)", spostamento "Tamarindo → Curubandé / Rincón de la Vieja"; sotto, tabella attività invariata |
| TC-18 | Nessun codice di prenotazione nella scheda | Aprire `/giorni`, `/giorni/2026-12-26`, `/mappa` e cercare nel DOM delle schede e delle card il testo `riferimentoPrenotazione` dei dati (es. il codice voli) e i nomi dei partecipanti | Assenti da schede e card. Verifica per asserzione sul testo, **nessuno screenshot** |
| TC-19 | Schede offline | Caricare l'app, disattivare la rete, aprire `/giorni` e un dettaglio | Schede complete, identiche a quelle online |

## Avvisi di pagamento sul pernottamento (UC-02 RB-C*, UC-04 RB-8)

Richiedono `Lodging.pagamento` nei dati. Importi presi da `content/itinerary.json` (riallineato a Notion il 29/11/2026); se cambiano, si aggiornano qui.
Unico pernottamento con contanti: Cabañas Tico Gringo (US$242,30, notti 27 e 28/12, check-in 27/12).

| ID | Titolo | Passi | Atteso |
| --- | --- | --- | --- |
| TC-30 | Solo contanti a Drake | Aprire `/giorni/2026-12-28` (seconda notte), poi `/giorni` e `/mappa` | In testa alla sezione pernottamento: "Pagamento solo in contanti: US$242,30", icona + testo, nota "A Drake non c'è bancomat: prelevare prima", nessuna menzione di check-in/check-out. La scheda in testa al dettaglio **non** ha l'avviso compatto. Il chip "Solo contanti US$242,30" è sulla scheda del 27/12 (check-in), in `/giorni`, nell'elenco sotto la mappa e nella card del marker di Bahía Drake; la scheda del 28/12 non ha chip |
| TC-31 | Capodanno senza avviso di pagamento | Aprire `/giorni/2026-12-31` e `/giorni` | London Themed Cabin non ha `pagamento`: nessun avviso, deposito né promemoria nel dettaglio; nella scheda del 31/12 nessun chip contanti. (Il testo "Deposito in contanti" non è più raggiungibile con i dati reali: resta coperto dagli unit test) |
| TC-32 | Confine: ultima notte prima del rientro | Aprire `/giorni/2027-01-08`, poi 09/01 e 10/01; poi `/giorni` | 08/01: "Solo carta, niente contanti: US$151,36" con nota "Online su Booking, prima dell'arrivo", intestazione senza contanti/carta/promemoria; in `/giorni` la scheda del 14° giorno non ha chip. 09/01 e 10/01: nessun avviso né promemoria, nessun errore, nessun campo vuoto |
| TC-33 | Promemoria il giorno prima | Aprire il dettaglio del 26/12, poi la scheda in `/giorni` | Dettaglio 26/12: "Domani serve contante: US$242,30 per Cabañas Tico Gringo" con la nota sul bancomat, una sola volta (la scheda in testa non lo ripete). In `/giorni` la scheda del 26/12 ha "Domani: contanti US$242,30", separato dalla riga Pernottamento. Nessun altro giorno ha promemoria |
| TC-34 | Seconda notte dello stesso soggiorno | Aprire `/giorni/2026-12-28` e `/giorni` | Nel dettaglio l'avviso Drake è nella sezione pernottamento; nella scheda del 28/12 nessun avviso; nessun promemoria il 28/12 |
| TC-35 | Solo carta e casi senza avviso | Aprire 26/12 (Hilton), 29/12 (La Parcela), 30/12 (Wide Mouth Frog), 04/01 (Arenal Xilopalo), 08/01 (Novatriana); poi 02/01 (Airbnb Curubandé) | Nei primi cinque: sezione pernottamento con "Solo carta, niente contanti" e importo; nessun "solo carta" nella scheda. Il 26/12 promemoria Drake e "solo carta" Hilton convivono senza confondersi. 02/01: nessun avviso. Confine 26/12: i tre voli restano invariati |
| TC-36 | Dati incompleti: importo mancante | In una copia di test di `itinerary.json`, togliere `importo` da `pagamento` di `lod-drake`; aprire 26/12, 27/12, `/giorni` e `/info` | "importo da confermare" al posto della cifra in promemoria (26/12), avviso (27/12), schede in `/giorni` ("Solo contanti — importo da confermare", "Domani: contanti — importo da confermare") e riga di `/info` con "1 importo da confermare"; nessun "US$242"; la build passa. **Fixture non disponibile al 03/12: non eseguito.** Vedi domanda aperta sul totale "almeno US$0" |
| TC-37 | Avvisi offline | Caricare l'app, disattivare la rete, aprire `/giorni/2026-12-26`, `/giorni/2026-12-27`, `/giorni/2026-12-28`, `/giorni` e `/mappa` (card del marker di Bahía Drake ed elenco sotto la mappa) | Promemoria e avviso presenti e identici a quelli online: per esteso nel dettaglio, compatti nelle schede di `/giorni`, card ed elenco sotto la mappa |
| TC-38 | Avvisi senza dati sensibili | Aprire 26/12, 27/12, 28/12, 31/12, 08/01 e `/info`, cercare nel DOM di avvisi, promemoria, schede e blocco contanti il `riferimentoPrenotazione` dei pernottamenti (es. il codice Booking di un pernottamento, letto da `itinerary.json`) e i nomi dei partecipanti | Assenti (il riferimento resta solo nel blocco pernottamento del dettaglio, UC-02). Verifica per asserzione sul testo, **nessuno screenshot** |
| TC-39 | Leggibile senza colore | Emulazione monocromatica su 26/12, 27/12, 28/12, 08/01 | Contanti, solo carta e promemoria si distinguono dal testo (e dall'icona) e dallo stato di prenotazione |

## Sezione Mappa (UC-01)

| ID | Titolo | Passi | Atteso |
| --- | --- | --- | --- |
| TC-20 | Tappe sulla mappa | Aprire `/mappa` | Ogni tappa dell'itinerario ha un marker numerato con il giorno di viaggio |
| TC-21 | Dalla tappa al giorno | Desktop: cliccare il marker di Manuel Antonio (→ giorno 5, 30/12). Mobile: toccare un marker, poi "Apri giorno N". Poi toccare una scheda nell'elenco sotto la mappa | Si apre il dettaglio del giorno corrispondente; su mobile il primo tocco apre solo la card |
| TC-22 | Dal giorno alla mappa | Dal 02/01 toccare "Vedi sulla mappa" (tappa Curubandé) | La mappa si apre (`?tappa=curubande`) centrata su quella tappa |
| TC-23 | Mappa senza rete | Disattivare la rete e aprire `/mappa` | L'elenco dei giorni resta leggibile e il degrado della mappa è comunicato, non una schermata bianca |
| TC-24 | Card del marker: arrivo e partenza (UC-04) | Desktop: passare sopra il marker di La Fortuna | Card con "Arrivo lun 04/01/2027 · Partenza mar 05/01/2027" e la scheda del giorno 10 |
| TC-25 | Tappa con due soggiorni (UC-04) | Passare sopra il marker di San José / Alajuela | Due soggiorni: 26/12/2026 → 27/12/2026 e 08/01/2027 → 09/01/2027, ciascuno con il suo "Apri giorno N" |
| TC-26 | Tappa di passaggio (UC-04) | Passare sopra i marker di Sierpe e di Puntarenas (traghetto) | Sierpe "Di passaggio: dom 27/12/2026, mar 29/12/2026"; Puntarenas "Di passaggio: gio 31/12/2026"; nessuna riga Arrivo/Partenza |
| TC-27 | Marker su touch (UC-04) | Viewport mobile: toccare un marker, poi "Apri giorno N" | Il primo tocco apre la card senza cambiare pagina; la card sta tutta nello schermo; "Apri giorno N" apre `/giorni/<data>`; target ≥ 44px |
| TC-28 | Marker da tastiera (UC-04) | Raggiungere un marker con Tab | Con il focus la card si apre; Invio apre il giorno |
| TC-29 | Elenco sotto la mappa offline (UC-04) | Disattivare la rete e aprire `/mappa` | Sotto la mappa 16 schede giorno complete; i marker, se visibili, aprono comunque la card |

## Sezione Informazioni generali (UC-03)

| ID | Titolo | Passi | Atteso |
| --- | --- | --- | --- |
| TC-40 | Numeri di emergenza | Aprire `/info` | 911, Cruz Roja, Bomberos, Tránsito e Ambasciata sono presenti come link `tel:` |
| TC-41 | Dati del passaporto nascosti | Aprire `/info` | Numero di passaporto e codice prenotazione sono mascherati finché non si tocca "Mostra" |
| TC-42 | Installazione senza dati privati | Rimuovere `content/private/` e ricaricare | L'app builda e la sezione mostra il messaggio di dato mancante, non un errore |
| TC-43 | Voli | Aprire `/info` | Tutti i segmenti di volo del viaggio sono elencati con data e orario |
| TC-44 | Noleggio e assicurazione | Aprire `/info` | Le voci non ancora prenotate sono marcate come tali, non lasciate vuote |
| TC-45 | Totale contanti per i pernottamenti | Aprire `/info` | Una sola riga: 27/12 Cabañas Tico Gringo US$242,30 (solo contanti). Totale "US$242,30"; nessuna riga "di cui" (niente deposito né PayPal). Nessuna struttura "solo carta" o senza pagamento |
| TC-46 | Totale contanti senza dati privati e offline | Rimuovere `content/private/`, ricaricare; poi disattivare la rete e riaprire `/info` | In entrambi i casi il blocco contanti è completo come in TC-45 (viene dall'itinerario, non dal file privato) |
| TC-47 | Nessun pernottamento con contanti | In una copia di test di `itinerary.json`, togliere `pagamento` da `lod-drake` (unico con contanti); aprire `/info` | Il blocco contanti c'è e dice "Nessun pernottamento richiede contanti."; nessun totale a zero, nessun errore |

## Trasversali

| ID | Titolo | Passi | Atteso |
| --- | --- | --- | --- |
| TC-60 | Uso da smartphone | Eseguire i TC principali in viewport mobile | Nessuno scroll orizzontale, nessun contenuto tagliato, target tattili ≥ 44px |
| TC-61 | Contrasto e assenza di colore | Attivare l'emulazione monocromatica | Stati "confermato" / "da prenotare" / "proposta" restano distinguibili |
| TC-62 | App senza rete | Navigare tra le tre sezioni offline | Tutto il contenuto testuale resta disponibile |
