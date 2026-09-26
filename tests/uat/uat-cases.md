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
| TC-09 | Contatti del giorno | Aprire il 28/12 | Il contatto della guida di Manuel Antonio è presente ed è un link `tel:` |

## Scheda riassuntiva del giorno (UC-04)

| ID | Titolo | Passi | Atteso |
| --- | --- | --- | --- |
| TC-10 | Schede nell'elenco giorni | Aprire `/giorni` | 16 schede; ognuna ha numero, data "ggg gg/mm/aaaa" (es. "sab 26/12/2026"), pernottamento con stato, spostamento, riassunto attività |
| TC-11 | Spostamento con tappe intermedie | Leggere la scheda del 30/12 | "Bahía Drake → Dominical / Dominicalito / Uvita", "via Sierpe, Térraba", mezzi auto e barca con icona + testo |
| TC-12 | Giorno senza spostamento | Leggere la scheda del 29/12 | "Nessuno spostamento: resti a Bahía Drake", non una riga vuota |
| TC-13 | Confine: 26/12 con tre voli | Leggere la scheda del 26/12 | Spostamento "3 voli → San José / Alajuela (aeroporto SJO)"; riassunto con "22:30 Ritiro auto a noleggio — AVIS aeroporto SJO" e nessun volo; pernottamento "Confermato" con icona + testo |
| TC-14 | Confine: rientro 09/01 → 10/01 | Leggere le schede del 09/01 e del 10/01 | 09/01: "Nessun pernottamento — notte in volo", spostamento "San José / Alajuela (aeroporto SJO) → 2 voli". 10/01: "Nessun pernottamento — rientro", spostamento "2 voli", riassunto "Solo voli". Nessun errore né campo vuoto |
| TC-15 | Giorno con dati incompleti | Leggere la scheda del 28/12 | Nessun orario inventato nel riassunto; "2 da prenotare" (barca e plancton); pernottamento "Cabañas Tico Gringo" |
| TC-16 | Troncamento del riassunto | In una copia di test di `itinerary.json`, aggiungere a un giorno una 4ª e 5ª attività di tipo `visita`; aprire `/giorni` | Si vedono 3 voci e "+2 altre"; titoli lunghi troncati su una riga senza scroll orizzontale. *Nessun giorno reale supera oggi 3 voci: serve la fixture* |
| TC-17 | Scheda nel dettaglio | Aprire `/giorni/2027-01-02` | In testa c'è la scheda con "sab 02/01/2027", pernottamento "Hotel Campo Verde", spostamento "Curubandé / Rincón de la Vieja → La Fortuna / Arenal"; sotto, tabella attività invariata |
| TC-18 | Nessun codice di prenotazione nella scheda | Aprire `/giorni`, `/giorni/2026-12-26`, `/mappa` e cercare nel DOM delle schede e delle card il testo `riferimentoPrenotazione` dei dati (es. il codice voli) e i nomi dei partecipanti | Assenti da schede e card. Verifica per asserzione sul testo, **nessuno screenshot** |
| TC-19 | Schede offline | Caricare l'app, disattivare la rete, aprire `/giorni` e un dettaglio | Schede complete, identiche a quelle online |

## Avvisi di pagamento sul pernottamento (UC-02 RB-C*, UC-04 RB-8)

Richiedono `Lodging.pagamento` nei dati. Importi presi dalle note dei pernottamenti
(Notion, 25/09/2026); se cambiano su Notion, si aggiornano qui.

| ID | Titolo | Passi | Atteso |
| --- | --- | --- | --- |
| TC-30 | Solo contanti a Drake | Aprire `/giorni/2026-12-28` | In testa alla sezione pernottamento: "Pagamento solo in contanti: US$197,10", icona + testo, nota "A Drake non c'è bancomat: prelevare prima", nessuna menzione di check-in/check-out. La scheda in testa al dettaglio **non** ha l'avviso compatto; in `/giorni` e nella card del marker di Bahía Drake la scheda del 28/12 ha "Solo contanti US$197,10" |
| TC-31 | Deposito in contanti a capodanno | Aprire `/giorni/2026-12-31` e `/giorni` | Nel dettaglio "Deposito in contanti: US$70 — restituito al check-out", testo diverso dal pagamento in contanti, scheda in testa senza avviso compatto; in `/giorni` la scheda del 31/12 ha "Deposito contanti US$70" |
| TC-32 | Confine: ultima notte prima del rientro | Aprire `/giorni/2027-01-08`, poi 09/01 e 10/01; poi `/giorni` | 08/01: "Pagamento in contanti (USD) o PayPal: US$141,25" con nota "Pagare prima dell'arrivo per ricevere il codice della cassetta chiavi"; in `/giorni` scheda "Contanti o PayPal US$141,25". 09/01 e 10/01: nessun avviso né promemoria, nessun errore, nessun campo vuoto |
| TC-33 | Promemoria il giorno prima | Aprire i dettagli di 27/12, 30/12, 07/01, poi le loro schede in `/giorni` | Dettaglio 27/12: "Domani serve contante: US$197,10 per Cabañas Tico Gringo" con la nota sul bancomat. Dettaglio 30/12: "Domani serve contante: deposito di US$70 per Nani House, restituito al check-out". Dettaglio 07/01 (si dorme a Puerto Viejo): "Domani: US$141,25 in contanti (USD) o PayPal per 3 Min from SJO airport Kaeli". Nel dettaglio il promemoria compare una sola volta (la scheda in testa non lo ripete). In `/giorni` la scheda ha "Domani: contanti" con importo, separato dalla riga Pernottamento |
| TC-34 | Seconda notte dello stesso soggiorno | Aprire `/giorni/2026-12-29` e `/giorni` | Nel dettaglio l'avviso Drake è nella sezione pernottamento; nella scheda del 29/12 nessun avviso; nessun promemoria il 29/12 |
| TC-35 | Solo carta e casi senza avviso | Aprire 26/12 (Hilton), 30/12 (The Elements), 01/01, 04/01, 05/01; poi 02/01 (Campo Verde) | Nei primi cinque: sezione pernottamento con "Solo carta, niente contanti" e importo; nessun "solo carta" nella scheda. Il 30/12 promemoria Nani House e "solo carta" di The Elements convivono senza confondersi. 02/01: nessun avviso. Confine 26/12: i tre voli restano invariati e non c'è promemoria (nessun giorno prima) |
| TC-36 | Dati incompleti: importo mancante | In una copia di test di `itinerary.json`, togliere `importo` da `pagamento` di `lod-capodanno` (deposito); aprire 30/12, 31/12, `/giorni` e `/info` | "importo da confermare" al posto della cifra in promemoria (30/12), avviso (31/12), scheda in `/giorni` ("Deposito contanti — importo da confermare") e riga di `/info`; totale "almeno US$338,35" con "1 importo da confermare"; la riga "di cui … deposito" **non** compare, "di cui US$141,25 pagabili con PayPal" sì; nessun importo inventato; la build passa |
| TC-37 | Avvisi offline | Caricare l'app, disattivare la rete, aprire `/giorni/2026-12-27`, `/giorni/2026-12-28`, `/giorni` e `/mappa` (card del marker di Bahía Drake ed elenco sotto la mappa) | Promemoria e avviso presenti e identici a quelli online: per esteso nel dettaglio, compatti nelle schede di `/giorni`, card ed elenco sotto la mappa |
| TC-38 | Avvisi senza dati sensibili | Aprire 27/12, 28/12, 31/12, 08/01 e `/info`, cercare nel DOM di avvisi, promemoria, schede e blocco contanti il `riferimentoPrenotazione` dei pernottamenti (es. "Booking.com 6025878145") e i nomi dei partecipanti | Assenti (il riferimento resta solo nel blocco pernottamento del dettaglio, UC-02). Verifica per asserzione sul testo, **nessuno screenshot** |
| TC-39 | Leggibile senza colore | Emulazione monocromatica su 27/12, 28/12, 31/12, 08/01, 26/12 | Contanti, contanti o PayPal, deposito, solo carta e promemoria si distinguono dal testo e dallo stato di prenotazione |

## Sezione Mappa (UC-01)

| ID | Titolo | Passi | Atteso |
| --- | --- | --- | --- |
| TC-20 | Tappe sulla mappa | Aprire `/mappa` | Ogni tappa dell'itinerario ha un marker numerato con il giorno di viaggio |
| TC-21 | Dalla tappa al giorno | Desktop: cliccare un marker. Mobile: toccare un marker, poi "Apri giorno N". Poi toccare una scheda nell'elenco sotto la mappa | Si apre il dettaglio del giorno corrispondente; su mobile il primo tocco apre solo la card |
| TC-22 | Dal giorno alla mappa | Da un giorno toccare "Vedi sulla mappa" | La mappa si apre centrata su quella tappa |
| TC-23 | Mappa senza rete | Disattivare la rete e aprire `/mappa` | L'elenco dei giorni resta leggibile e il degrado della mappa è comunicato, non una schermata bianca |
| TC-24 | Card del marker: arrivo e partenza (UC-04) | Desktop: passare sopra il marker di La Fortuna | Card con "Arrivo sab 02/01/2027 · Partenza lun 04/01/2027" e la scheda del giorno 8 |
| TC-25 | Tappa con due soggiorni (UC-04) | Passare sopra il marker di San José / Alajuela | Due soggiorni: 26/12/2026 → 27/12/2026 e 08/01/2027 → 09/01/2027, ciascuno con il suo "Apri giorno N" |
| TC-26 | Tappa di passaggio (UC-04) | Passare sopra il marker di Sierpe | "Di passaggio: lun 28/12/2026, mer 30/12/2026"; nessuna riga Arrivo/Partenza |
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
| TC-45 | Totale contanti per i pernottamenti | Aprire `/info` | Righe in ordine: 28/12 Cabañas Tico Gringo US$197,10 (solo contanti), 31/12 Nani House US$70 (deposito, restituito al check-out), 08/01 Kaeli US$141,25 (contanti o PayPal). Totale "US$408,35", "di cui US$70 deposito, restituito al check-out", "di cui US$141,25 pagabili con PayPal". Nessuna struttura "solo carta" |
| TC-46 | Totale contanti senza dati privati e offline | Rimuovere `content/private/`, ricaricare; poi disattivare la rete e riaprire `/info` | In entrambi i casi il blocco contanti è completo come in TC-45 (viene dall'itinerario, non dal file privato) |
| TC-47 | Nessun pernottamento con contanti | In una copia di test di `itinerary.json`, togliere `pagamento` da `lod-drake`, `lod-capodanno` e `lod-sjo-2`; aprire `/info` | Il blocco contanti c'è e dice "Nessun pernottamento richiede contanti."; nessun totale a zero, nessun errore |

## Trasversali

| ID | Titolo | Passi | Atteso |
| --- | --- | --- | --- |
| TC-60 | Uso da smartphone | Eseguire i TC principali in viewport mobile | Nessuno scroll orizzontale, nessun contenuto tagliato, target tattili ≥ 44px |
| TC-61 | Contrasto e assenza di colore | Attivare l'emulazione monocromatica | Stati "confermato" / "da prenotare" / "proposta" restano distinguibili |
| TC-62 | App senza rete | Navigare tra le tre sezioni offline | Tutto il contenuto testuale resta disponibile |
