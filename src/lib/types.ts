export type StatoPrenotazione =
  | "confermato"
  | "da_prenotare"
  | "proposta"
  | "non_richiesta";

export type TipoAttivita =
  | "spostamento"
  | "visita"
  | "tour"
  | "volo"
  | "traghetto"
  | "pasto"
  | "relax"
  | "logistica";

export type Fonte = {
  nome: string;
  url?: string | null;
  raccoltoIl: string;
};

export type InfoUtile = {
  testo: string;
  fonte: Fonte;
};

export type LuogoDiInteresse = {
  nome: string;
  note?: string | null;
};

export type Place = {
  id: string;
  nome: string;
  regione: string;
  coordinate: { lat: number; lng: number };
  coordinateApprossimate?: boolean;
  descrizione?: string;
  infoUtili: InfoUtile[];
  luoghiDiInteresse: LuogoDiInteresse[];
};

export type Contact = {
  id: string;
  nome: string;
  ruolo: "guida" | "struttura" | "noleggio" | "emergenza" | "consolato" | "altro";
  telefono?: string | null;
  url?: string | null;
  note?: string | null;
};

/** Modalità di pagamento al banco (UC-02 RB-C1…RB-C8). `alternativa` solo con `contanti`. */
export type Pagamento = {
  tipo: "contanti" | "deposito_contanti" | "solo_carta";
  /** Totale del soggiorno, non per notte. Assente = "importo da confermare". */
  importo?: number;
  valuta: "USD";
  alternativa?: string;
  nota?: string;
};

export type Lodging = {
  id: string;
  nome: string;
  placeId: string;
  indirizzo?: string | null;
  statoPrenotazione: StatoPrenotazione;
  riferimentoPrenotazione?: string | null;
  contattoIds: string[];
  note?: string | null;
  pagamento?: Pagamento;
};

export type Activity = {
  id: string;
  oraInizio?: string | null;
  oraFine?: string | null;
  titolo: string;
  tipo: TipoAttivita;
  placeId?: string | null;
  note?: string | null;
  statoPrenotazione: StatoPrenotazione;
  riferimentoPrenotazione?: string | null;
};

export type Day = {
  data: string;
  numero: number;
  titolo: string;
  stato: "confermato" | "proposta";
  placeIds: string[];
  lodgingId?: string | null;
  contattoIds: string[];
  note?: string | null;
  activities: Activity[];
};

export type Trip = {
  id: string;
  titolo: string;
  dataInizio: string;
  dataFine: string;
  fusoOrario: string;
  partecipanti: string[];
  fonte: Fonte;
};

export type Itinerary = {
  trip: Trip;
  places: Place[];
  contacts: Contact[];
  lodgings: Lodging[];
  days: Day[];
};

/** Dati personali: vivono in content/private/, mai versionati. */
export type Traveler = {
  id: string;
  nome: string;
  cognome: string;
  telefono?: string | null;
  passaporto: {
    numero?: string | null;
    scadenza?: string | null;
    fotoFile?: string | null;
  };
  esta?: { stato: string; numero?: string | null } | null;
  note?: string | null;
};

export type TripPrivate = {
  travelers: Traveler[];
  voli: {
    compagnia?: string | null;
    codicePrenotazione?: string | null;
    passeggeriSullaPrenotazione?: string[];
    tariffaPerPersona?: string | null;
    note?: string | null;
  };
  noleggioAuto: {
    societa?: string | null;
    telefono?: string | null;
    ritiro?: { luogo?: string | null; data?: string | null; ora?: string | null } | null;
    riconsegna?: { luogo?: string | null; data?: string | null; ora?: string | null } | null;
    numeroContratto?: string | null;
    assicurazione?: {
      compagnia?: string | null;
      numeroPolizza?: string | null;
      copertura?: string | null;
    } | null;
    note?: string | null;
  };
  assicurazioneViaggio: {
    compagnia?: string | null;
    numeroPolizza?: string | null;
    telefonoCentraleOperativa?: string | null;
    copertura?: string | null;
    validaDal?: string | null;
    validaAl?: string | null;
    note?: string | null;
  };
};
