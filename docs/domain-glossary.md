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
| **Stato del giorno** | `confermato` (l'itinerario del giorno è deciso) o `proposta` (giornata dell'estensione 05–08/01, ancora da confermare). |
| **Info utile** | Un'informazione sul posto presa da una fonte esterna, con il nome della fonte e la data in cui è stata raccolta. |
| **Luogo di interesse** | Un punto notevole dentro o vicino a una tappa, non necessariamente in programma. |
| **Estensione** | I giorni 05–08/01, proposti ma non ancora confermati (alternative: Tortuguero, Santa Teresa, Rio Celeste). |
| **Dati privati** | Documenti dei partecipanti, codice di prenotazione dei voli, noleggio auto, assicurazione. Vivono in `content/private/`, mai versionati. |
