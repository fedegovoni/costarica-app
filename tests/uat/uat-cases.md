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

## Sezione Mappa (UC-01)

| ID | Titolo | Passi | Atteso |
| --- | --- | --- | --- |
| TC-20 | Tappe sulla mappa | Aprire `/mappa` | Ogni tappa dell'itinerario ha un marker numerato con il giorno di viaggio |
| TC-21 | Dalla tappa al giorno | Toccare un marker (o la voce in elenco) | Si apre il dettaglio del giorno corrispondente |
| TC-22 | Dal giorno alla mappa | Da un giorno toccare "Vedi sulla mappa" | La mappa si apre centrata su quella tappa |
| TC-23 | Mappa senza rete | Disattivare la rete e aprire `/mappa` | L'elenco delle tappe resta leggibile e il degrado della mappa è comunicato, non una schermata bianca |

## Sezione Informazioni generali (UC-03)

| ID | Titolo | Passi | Atteso |
| --- | --- | --- | --- |
| TC-40 | Numeri di emergenza | Aprire `/info` | 911, Cruz Roja, Bomberos, Tránsito e Ambasciata sono presenti come link `tel:` |
| TC-41 | Dati del passaporto nascosti | Aprire `/info` | Numero di passaporto e codice prenotazione sono mascherati finché non si tocca "Mostra" |
| TC-42 | Installazione senza dati privati | Rimuovere `content/private/` e ricaricare | L'app builda e la sezione mostra il messaggio di dato mancante, non un errore |
| TC-43 | Voli | Aprire `/info` | Tutti i segmenti di volo del viaggio sono elencati con data e orario |
| TC-44 | Noleggio e assicurazione | Aprire `/info` | Le voci non ancora prenotate sono marcate come tali, non lasciate vuote |

## Trasversali

| ID | Titolo | Passi | Atteso |
| --- | --- | --- | --- |
| TC-60 | Uso da smartphone | Eseguire i TC principali in viewport mobile | Nessuno scroll orizzontale, nessun contenuto tagliato, target tattili ≥ 44px |
| TC-61 | Contrasto e assenza di colore | Attivare l'emulazione monocromatica | Stati "confermato" / "da prenotare" / "proposta" restano distinguibili |
| TC-62 | App senza rete | Navigare tra le tre sezioni offline | Tutto il contenuto testuale resta disponibile |
