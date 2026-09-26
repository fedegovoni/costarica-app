import raw from "../../content/itinerary.json";
import type { Activity, Day, Itinerary, Lodging, Place, Contact } from "./types";

const itinerary = raw as unknown as Itinerary;

/**
 * Validazione a build time. Meglio una build rossa che un orario sbagliato
 * mostrato in viaggio.
 */
function valida(it: Itinerary): Itinerary {
  const errori: string[] = [];
  const placeIds = new Set(it.places.map((p) => p.id));
  const lodgingIds = new Set(it.lodgings.map((l) => l.id));
  const contactIds = new Set(it.contacts.map((c) => c.id));
  const oraRe = /^([01]\d|2[0-3]):[0-5]\d$/;

  if (new Set(it.days.map((d) => d.data)).size !== it.days.length) {
    errori.push("Sono presenti due giorni con la stessa data.");
  }

  for (const d of it.days) {
    if (Number.isNaN(Date.parse(d.data))) errori.push(`Giorno ${d.data}: data non valida.`);
    if (d.lodgingId && !lodgingIds.has(d.lodgingId)) {
      errori.push(`Giorno ${d.data}: pernottamento "${d.lodgingId}" inesistente.`);
    }
    for (const id of d.placeIds) {
      if (!placeIds.has(id)) errori.push(`Giorno ${d.data}: tappa "${id}" inesistente.`);
    }
    for (const id of d.contattoIds) {
      if (!contactIds.has(id)) errori.push(`Giorno ${d.data}: contatto "${id}" inesistente.`);
    }
    for (const a of d.activities) {
      if (a.oraInizio && !oraRe.test(a.oraInizio)) {
        errori.push(`Giorno ${d.data}, attività "${a.titolo}": ora di inizio non valida.`);
      }
      if (a.oraFine && !oraRe.test(a.oraFine)) {
        errori.push(`Giorno ${d.data}, attività "${a.titolo}": ora di fine non valida.`);
      }
      if (a.placeId && !placeIds.has(a.placeId)) {
        errori.push(`Giorno ${d.data}, attività "${a.titolo}": tappa "${a.placeId}" inesistente.`);
      }
    }
  }

  for (const l of it.lodgings) {
    if (!placeIds.has(l.placeId)) {
      errori.push(`Pernottamento "${l.id}": tappa "${l.placeId}" inesistente.`);
    }
    errori.push(...erroriPagamento(l));
  }

  if (errori.length > 0) {
    throw new Error(`content/itinerary.json non valido:\n- ${errori.join("\n- ")}`);
  }
  return it;
}

const TIPI_PAGAMENTO = ["contanti", "deposito_contanti", "solo_carta"];

/** UC-02 "Dati coinvolti": validazione di Lodging.pagamento. Esportata per i test. */
export function erroriPagamento(l: Lodging): string[] {
  const p = l.pagamento;
  if (p === undefined) return [];
  const e: string[] = [];
  const pre = `Pernottamento "${l.id}", pagamento:`;
  if (!TIPI_PAGAMENTO.includes(p.tipo)) e.push(`${pre} tipo "${p.tipo}" non valido.`);
  if (p.valuta !== "USD") e.push(`${pre} valuta "${p.valuta}" non valida (solo USD).`);
  if (p.importo !== undefined && !(typeof p.importo === "number" && p.importo > 0)) {
    e.push(`${pre} importo deve essere un numero > 0.`);
  }
  if (p.alternativa !== undefined && p.tipo !== "contanti") {
    e.push(`${pre} "alternativa" ammessa solo con tipo contanti.`);
  }
  return e;
}

const validato = valida(itinerary);

export const trip = validato.trip;
export const places = validato.places;
export const contacts = validato.contacts;
export const lodgings = validato.lodgings;

/** Giorni ordinati per data. */
export const days: Day[] = [...validato.days].sort((a, b) => a.data.localeCompare(b.data));

export function getDay(data: string): Day | undefined {
  return days.find((d) => d.data === data);
}

export function getPlace(id: string | null | undefined): Place | undefined {
  return id ? places.find((p) => p.id === id) : undefined;
}

export function getLodging(id: string | null | undefined): Lodging | undefined {
  return id ? lodgings.find((l) => l.id === id) : undefined;
}

export function getContact(id: string): Contact | undefined {
  return contacts.find((c) => c.id === id);
}

/** Il giorno in cui una tappa viene visitata per la prima volta. */
export function primoGiornoDellaTappa(placeId: string): Day | undefined {
  return days.find((d) => d.placeIds.includes(placeId));
}

/** Tappe che compaiono almeno una volta nell'itinerario, in ordine di visita. */
export function tappeDellItinerario(): { place: Place; day: Day }[] {
  const visti = new Set<string>();
  const out: { place: Place; day: Day }[] = [];
  for (const d of days) {
    for (const id of d.placeIds) {
      if (visti.has(id)) continue;
      const p = getPlace(id);
      if (p) {
        visti.add(id);
        out.push({ place: p, day: d });
      }
    }
  }
  return out;
}

/**
 * Attività ordinate per ora di inizio; quelle senza orario restano in coda
 * nell'ordine in cui sono state inserite — mai scartate.
 */
export function attivitaOrdinate(day: Day): Activity[] {
  const con = day.activities.filter((a) => a.oraInizio);
  const senza = day.activities.filter((a) => !a.oraInizio);
  con.sort((a, b) => (a.oraInizio ?? "").localeCompare(b.oraInizio ?? ""));
  return [...con, ...senza];
}

export function giornoPrecedente(data: string): Day | undefined {
  const i = days.findIndex((d) => d.data === data);
  return i > 0 ? days[i - 1] : undefined;
}

export function giornoSuccessivo(data: string): Day | undefined {
  const i = days.findIndex((d) => d.data === data);
  return i >= 0 && i < days.length - 1 ? days[i + 1] : undefined;
}
