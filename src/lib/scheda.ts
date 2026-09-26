/**
 * Logica derivata della scheda del giorno (UC-04). Funzioni pure sui dati
 * validati di itinerary.ts; il risultato è serializzabile, così passa dai
 * server component ai client component (card della mappa) senza portarsi
 * dietro l'intero itinerario. Mai riferimenti di prenotazione qui dentro.
 */
import type { Day, Pagamento, StatoPrenotazione, TipoAttivita } from "./types";
import {
  attivitaOrdinate,
  days,
  getLodging,
  getPlace,
  giornoPrecedente,
  lodgings,
  trip,
} from "./itinerary";
import { pagamentiDelGiorno, richiedeContanti } from "./pagamento";

export type Mezzo = "auto" | "barca" | "volo";

const TIPO_DEL_MEZZO: Record<Mezzo, TipoAttivita> = {
  auto: "spostamento",
  barca: "traghetto",
  volo: "volo",
};
const MEZZI: Mezzo[] = ["auto", "barca", "volo"];
const TRASFERIMENTI = new Set<TipoAttivita>(["spostamento", "traghetto", "volo"]);
const MAX_VOCI = 3;

export type Pernottamento = { nome: string; stato: StatoPrenotazione } | { testo: string };

export type Spostamento = ({ da: string; a: string } | { testo: string }) & {
  via: string[];
  mezzi: Mezzo[];
};

export type RiassuntoAttivita = {
  voci: { ora: string | null; titolo: string }[];
  altre: number;
  /** Testo di ripiego quando non c'è nessuna voce da mostrare. */
  vuoto: string | null;
  daPrenotare: number;
  daDecidere: number;
};

export type RiassuntoGiorno = {
  data: string;
  numero: number;
  totaleGiorni: number;
  titolo: string;
  proposta: boolean;
  fusoOrario: string;
  pernottamento: Pernottamento;
  spostamento: Spostamento;
  attivita: RiassuntoAttivita;
  /** RB-8: contanti o deposito, solo al check-in. */
  contanti: Pagamento | null;
  /** RB-8: check-in con contanti o deposito domani. */
  promemoria: Pagamento | null;
};

/** RB-2, A3. */
export function pernottamento(day: Day): Pernottamento {
  if (!day.lodgingId) {
    const ultimo = day.data === days[days.length - 1]?.data;
    return {
      testo: ultimo ? "Nessun pernottamento — rientro" : "Nessun pernottamento — notte in volo",
    };
  }
  const l = getLodging(day.lodgingId);
  return l
    ? { nome: l.nome, stato: l.statoPrenotazione }
    : { nome: "Pernottamento da definire", stato: "da_prenotare" };
}

const tappaDellaNotte = (d: Day | undefined) => getPlace(getLodging(d?.lodgingId)?.placeId);

/** RB-3: dal pernottamento di ieri a quello di stanotte. */
export function spostamento(day: Day): Spostamento {
  const origine = tappaDellaNotte(giornoPrecedente(day.data));
  const destinazione = tappaDellaNotte(day);

  if (origine && destinazione && origine.id === destinazione.id) {
    return { testo: `Nessuno spostamento: resti a ${destinazione.nome}`, via: [], mezzi: [] };
  }

  const nVoli = day.activities.filter((a) => a.tipo === "volo").length;
  const voli = nVoli === 1 ? "1 volo" : `${nVoli} voli`;
  const capi = new Set([origine?.id, destinazione?.id]);
  const via = day.placeIds
    .filter((id) => !capi.has(id))
    .map((id) => getPlace(id)?.nome)
    .filter((n) => n !== undefined);
  const mezzi = MEZZI.filter((m) => day.activities.some((a) => a.tipo === TIPO_DEL_MEZZO[m]));

  const da = origine?.nome ?? (nVoli > 0 ? voli : null);
  const a = destinazione?.nome ?? (nVoli > 0 ? voli : null);
  if (!origine && !destinazione) {
    return { testo: nVoli > 0 ? voli : "Nessuno spostamento", via, mezzi };
  }
  if (da && a) return { da, a, via, mezzi };
  // Un capo mancante senza voli: non succede nei dati attuali (la spec non lo copre).
  return {
    testo: origine ? `In partenza da ${origine.nome}` : `Arrivo a ${destinazione!.nome}`,
    via,
    mezzi,
  };
}

/** RB-4. */
export function riassuntoAttivita(day: Day): RiassuntoAttivita {
  const tutte = attivitaOrdinate(day);
  const ammesse = tutte.filter((a) => !TRASFERIMENTI.has(a.tipo));
  let vuoto: string | null = null;
  if (tutte.length === 0) vuoto = "Nessuna attività pianificata";
  else if (ammesse.length === 0) {
    vuoto = tutte.every((a) => a.tipo === "volo") ? "Solo voli" : "Solo trasferimento";
  }
  return {
    voci: ammesse.slice(0, MAX_VOCI).map((a) => ({ ora: a.oraInizio ?? null, titolo: a.titolo })),
    altre: Math.max(0, ammesse.length - MAX_VOCI),
    vuoto,
    daPrenotare: tutte.filter((a) => a.statoPrenotazione === "da_prenotare").length,
    daDecidere: tutte.filter((a) => a.statoPrenotazione === "proposta").length,
  };
}

export function riassuntoGiorno(day: Day): RiassuntoGiorno {
  const { stanotte, domani } = pagamentiDelGiorno(day.data, days, lodgings);
  return {
    data: day.data,
    numero: day.numero,
    totaleGiorni: days.length,
    titolo: day.titolo,
    proposta: day.stato === "proposta",
    fusoOrario: trip.fusoOrario,
    pernottamento: pernottamento(day),
    spostamento: spostamento(day),
    attivita: riassuntoAttivita(day),
    contanti: stanotte?.checkIn && richiedeContanti(stanotte.pagamento) ? stanotte.pagamento : null,
    promemoria: domani?.pagamento ?? null,
  };
}

const giornoDopo = (iso: string) =>
  new Date(Date.parse(iso) + 86_400_000).toISOString().slice(0, 10);

export type SoggiorniTappa = {
  soggiorni: { arrivo: string; numeroArrivo: number; partenza: string }[];
  /** Solo per le tappe senza pernottamenti (RB-5). */
  passaggi: { data: string; numero: number }[];
};

/** RB-5: soggiorni = notti consecutive con pernottamento nella tappa. */
export function soggiorniDellaTappa(placeId: string): SoggiorniTappa {
  const soggiorni: SoggiorniTappa["soggiorni"] = [];
  let ieriQui = false;
  for (const d of days) {
    const qui = getLodging(d.lodgingId)?.placeId === placeId;
    if (qui && ieriQui) soggiorni[soggiorni.length - 1].partenza = giornoDopo(d.data);
    else if (qui) soggiorni.push({ arrivo: d.data, numeroArrivo: d.numero, partenza: giornoDopo(d.data) });
    ieriQui = qui;
  }
  const passaggi = soggiorni.length
    ? []
    : days.filter((d) => d.placeIds.includes(placeId)).map((d) => ({ data: d.data, numero: d.numero }));
  return { soggiorni, passaggi };
}
