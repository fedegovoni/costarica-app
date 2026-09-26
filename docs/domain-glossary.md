# Glossario del dominio

Termini usati nel progetto, nell'interfaccia e nei dati. Se un termine
manca qui, non va usato nel codice né nell'UI finché non viene aggiunto.

| Termine | Significato |
| --- | --- |
| **Viaggio** (`Trip`) | Il viaggio in Costa Rica: 26/12/2026 → 10/01/2027, quattro partecipanti. |
| **Giorno** (`Day`) | Una data del viaggio, con titolo, attività, pernottamento e contatti. I giorni sono numerati da 1 a N in ordine di data. |
| **Attività** (`Activity`) | Qualcosa che si fa in un giorno: spostamento, visita, tour, volo, traghetto, pasto, relax, logistica. Ha un'ora di inizio e, se nota, di fine. |
| **Tappa** (`Place`) | Una località dell'itinerario con coordinate. È ciò che compare come marker sulla mappa. Una tappa può essere toccata in più giorni. |
| **Pernottamento** (`Lodging`) | Dove si dorme una notte: struttura, tappa di riferimento, stato e riferimento della prenotazione. |
| **Contatto** (`Contact`) | Un numero da chiamare: guida, struttura, noleggio, emergenza, consolato. |
| **Stato di prenotazione** | `confermato` (prenotato o comunque certo), `da_prenotare` (previsto ma non ancora prenotato), `proposta` (idea non ancora decisa), `non_richiesta` (non serve prenotare). |
| **Stato del giorno** | `confermato` (l'itinerario del giorno è deciso) o `proposta` (giornata ancora da confermare). Oggi tutti i giorni sono `confermato`. |
| **Info utile** | Un'informazione sul posto presa da una fonte esterna, con il nome della fonte e la data in cui è stata raccolta. |
| **Luogo di interesse** | Un punto notevole dentro o vicino a una tappa, non necessariamente in programma. |
| **Scheda del giorno** | Riepilogo compatto di un giorno: data, pernottamento con stato, spostamento, riassunto attività. Stessa scheda in elenco giorni, dettaglio e mappa (UC-04). |
| **Spostamento** (del giorno) | "Origine → Destinazione" derivato dai pernottamenti della notte prima e di stanotte, con tappe intermedie e mezzi (UC-04). |
| **Soggiorno** | Notti consecutive nella stessa tappa. Arrivo = prima notte, partenza = giorno dopo l'ultima notte. Una tappa può averne più di uno (SJO). |
| **Giorno di check-in** | Il giorno della prima notte di un soggiorno in una struttura (es. 28/12 per Drake, non il 29/12). |
| **Avviso di pagamento** | Avviso sul pernottamento derivato da `Lodging.pagamento`. Tipi: *contanti* (si paga in contanti, eventualmente con un'alternativa come PayPal; es. Drake, Kaeli), *deposito in contanti* (cauzione restituita al check-out; es. Nani House), *solo carta* (niente contanti; es. Hilton, Blue Morpho). UC-02, UC-04. |
| **Promemoria contanti** | Avviso "Domani serve contante" mostrato il giorno prima del check-in in una struttura con contanti o deposito, ovunque si dorma quel giorno (UC-02 RB-C5). |
| **Totale contanti** | In `/info`: somma degli importi di contanti e depositi dei pernottamenti, cioè il massimo che può servire, con in evidenza la quota di deposito restituita e quella pagabile con PayPal (UC-03 RB-6). |
| **Dati privati** | Documenti dei partecipanti, codice di prenotazione dei voli, noleggio auto, assicurazione. Vivono in `content/private/`, mai versionati. |
