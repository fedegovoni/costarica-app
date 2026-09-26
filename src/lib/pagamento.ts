/**
 * Avvisi di pagamento sul pernottamento (UC-02 RB-C1…RB-C8, UC-04 RB-8, UC-03 RB-6).
 * Funzioni pure: niente import dell'itinerario, così il modulo entra anche nei
 * client component senza portarsi dietro il JSON. Testi: design/avvisi-pagamento.md §5
 * e design/scheda-giorno.md §6.
 */
import type { Day, Lodging, Pagamento } from "./types";

export const DA_CONFERMARE = "importo da confermare";

/** "US$197,10", "US$70", "US$1.234,50": decimali solo se non interi. */
export function usd(n: number): string {
  const cifre = Number.isInteger(n) ? 0 : 2;
  return `US$${new Intl.NumberFormat("it-IT", { minimumFractionDigits: cifre, maximumFractionDigits: cifre }).format(n)}`;
}

const cifra = (p: Pagamento) => (p.importo === undefined ? DA_CONFERMARE : usd(p.importo));

export const richiedeContanti = (p: Pagamento | undefined): p is Pagamento =>
  p !== undefined && p.tipo !== "solo_carta";

/** Avviso esteso nella sezione Pernottamento del dettaglio (RB-C2, RB-C3). */
export function testoAvviso(p: Pagamento): string {
  const c = cifra(p);
  if (p.tipo === "deposito_contanti") return `Deposito in contanti: ${c} — restituito al check-out`;
  if (p.tipo === "solo_carta") return `Solo carta, niente contanti: ${c}`;
  return p.alternativa
    ? `Pagamento in contanti (USD) o ${p.alternativa}: ${c}`
    : `Pagamento solo in contanti: ${c}`;
}

/** Promemoria esteso in cima al dettaglio, il giorno prima del check-in (RB-C5). */
export function testoPromemoria(p: Pagamento, struttura: string): string {
  const i = p.importo === undefined ? null : usd(p.importo);
  if (p.tipo === "deposito_contanti") {
    return i
      ? `Domani serve contante: deposito di ${i} per ${struttura}, restituito al check-out`
      : `Domani serve contante: deposito per ${struttura}, ${DA_CONFERMARE}`;
  }
  if (p.alternativa) {
    return i
      ? `Domani: ${i} in contanti (USD) o ${p.alternativa} per ${struttura}`
      : `Domani: contanti (USD) o ${p.alternativa} per ${struttura}, ${DA_CONFERMARE}`;
  }
  return i
    ? `Domani serve contante: ${i} per ${struttura}`
    : `Domani serve contante per ${struttura}: ${DA_CONFERMARE}`;
}

/** Chip della scheda al check-in (UC-04 RB-8). */
export function testoChip(p: Pagamento): string {
  const base =
    p.tipo === "deposito_contanti"
      ? "Deposito contanti"
      : p.alternativa
        ? `Contanti o ${p.alternativa}`
        : "Solo contanti";
  return p.importo === undefined ? `${base} — ${DA_CONFERMARE}` : `${base} ${usd(p.importo)}`;
}

/** Chip promemoria della scheda (UC-04 RB-8, scheda-giorno.md §6). */
export function testoChipPromemoria(p: Pagamento): string {
  if (p.importo === undefined) return `Domani: contanti — ${DA_CONFERMARE}`;
  const coda =
    p.tipo === "deposito_contanti" ? " (deposito)" : p.alternativa ? ` o ${p.alternativa}` : "";
  return `Domani: contanti ${usd(p.importo)}${coda}`;
}

export type AvvisoGiorno = { pagamento: Pagamento; struttura: string };

export type PagamentiDelGiorno = {
  /** Pernottamento di stanotte con `pagamento` (anche solo carta), ogni notte del soggiorno. */
  stanotte: (AvvisoGiorno & { checkIn: boolean }) | null;
  /** Check-in con contanti o deposito il giorno successivo. */
  domani: AvvisoGiorno | null;
};

/** RB-C5, RB-C6. `giorni` ordinati e consecutivi, come `days` di itinerary.ts. */
export function pagamentiDelGiorno(data: string, giorni: Day[], lodgings: Lodging[]): PagamentiDelGiorno {
  const i = giorni.findIndex((d) => d.data === data);
  const alloggio = (k: number) => lodgings.find((l) => l.id === giorni[k]?.lodgingId);
  const checkIn = (k: number) => !!giorni[k]?.lodgingId && giorni[k - 1]?.lodgingId !== giorni[k].lodgingId;

  const oggi = i < 0 ? undefined : alloggio(i);
  const dopo = i < 0 ? undefined : alloggio(i + 1);
  return {
    stanotte: oggi?.pagamento
      ? { pagamento: oggi.pagamento, struttura: oggi.nome, checkIn: checkIn(i) }
      : null,
    domani:
      dopo && richiedeContanti(dopo.pagamento) && checkIn(i + 1)
        ? { pagamento: dopo.pagamento, struttura: dopo.nome }
        : null,
  };
}

export type ContantiPernottamenti = {
  righe: { data: string; struttura: string; importo: string; tipo: string; mancante: boolean }[];
  /** null se non ci sono righe (vuoto: nessun totale a zero, TC-47). */
  totale: string | null;
  /** "1 importo da confermare" / "N importi da confermare", o null. */
  mancanti: string | null;
  diCui: string[];
};

/** UC-03 RB-6: totale contanti per /info, una riga per pernottamento in ordine di check-in. */
export function contantiPernottamenti(giorni: Day[], lodgings: Lodging[]): ContantiPernottamenti {
  const visti = new Set<string>();
  const trovati: { data: string; l: Lodging; p: Pagamento }[] = [];
  for (const d of giorni) {
    const l = lodgings.find((x) => x.id === d.lodgingId);
    if (!l || visti.has(l.id) || !richiedeContanti(l.pagamento)) continue;
    visti.add(l.id);
    trovati.push({ data: d.data, l, p: l.pagamento });
  }

  const somma = Math.round(trovati.reduce((s, t) => s + (t.p.importo ?? 0), 0) * 100) / 100;
  const nMancanti = trovati.filter((t) => t.p.importo === undefined).length;
  const diCui: string[] = [];
  for (const { p } of trovati) {
    if (p.importo === undefined) continue;
    if (p.tipo === "deposito_contanti") diCui.push(`di cui ${usd(p.importo)} deposito, restituito al check-out`);
    else if (p.alternativa) diCui.push(`di cui ${usd(p.importo)} pagabili con ${p.alternativa}`);
  }

  return {
    righe: trovati.map(({ data, l, p }) => ({
      data,
      struttura: l.nome,
      importo: cifra(p),
      mancante: p.importo === undefined,
      tipo:
        p.tipo === "deposito_contanti"
          ? "deposito, restituito al check-out"
          : p.alternativa
            ? `contanti o ${p.alternativa}`
            : "solo contanti",
    })),
    totale: trovati.length === 0 ? null : `${nMancanti > 0 ? "almeno " : ""}${usd(somma)}`,
    mancanti:
      nMancanti === 0 ? null : `${nMancanti} ${nMancanti === 1 ? "importo" : "importi"} da confermare`,
    diCui,
  };
}
