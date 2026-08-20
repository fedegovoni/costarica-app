# Dati personali

L'app tratta dati di quattro persone. Non c'è un backend, non c'è un database e
non c'è un fornitore terzo: tutto sta in file sul computer di chi sviluppa e nel
bundle di chi consulta l'app. Questo semplifica molto, e sposta tutto il rischio
sulla **distribuzione**.

## Cosa è sensibile

| Dato | Dove vive | Rischio |
| --- | --- | --- |
| Numero e foto del passaporto | `content/private/`, `public/passaporti/` | Alto |
| Codice di prenotazione dei voli | `content/private/` | Medio-alto: con cognome + codice si accede alla prenotazione e la si può modificare |
| Numero di polizza e contratto di noleggio | `content/private/` | Medio |
| Numeri di telefono dei partecipanti | `content/private/` | Basso-medio |
| Itinerario, tappe, orari | `content/itinerary.json` | Basso, ma dice a chiunque legga che le case sono vuote per due settimane |

## Regole

1. `content/private/` e `public/passaporti/` sono in `.gitignore`. Non si
   forzano in un commit, mai. Se ci finiscono per errore non basta un commit
   di rimozione: va riscritta la storia.
2. Un clone pulito, senza i file privati, deve buildare e funzionare: l'app
   mostra "dati non presenti su questa installazione".
3. Nell'interfaccia, numero di passaporto e codice di prenotazione sono
   **mascherati di default** e si rivelano con un tocco esplicito
   (componente `DatoRiservato`). Una schermata aperta al banco del noleggio non
   deve esporre i documenti di tutto il gruppo.
4. Gli screenshot degli UAT non ritraggono mai dati personali reali: si
   verifica la presenza dei campi con asserzioni, non con immagini.
5. Niente dati personali nei log, negli URL o nei parametri di query.

## Se l'app viene pubblicata online

L'ipotesi di default è **uso locale o in LAN** (`npm run dev` aperto dal
telefono sulla rete di casa, oppure build statica copiata sui telefoni).
Se invece si decide di pubblicarla:

- la sezione `/info` va protetta da autenticazione, oppure
- i dati privati non vengono inclusi nella build pubblicata e restano su una
  copia locale.

Un indirizzo non elencato non è una protezione.

## Da decidere con Federico

- Come viene distribuita l'app agli altri tre partecipanti (build statica sul
  telefono? sito protetto? PWA installabile?).
- Se le foto dei passaporti servono davvero nell'app, o se conviene tenerle
  solo nella copia cartacea.
