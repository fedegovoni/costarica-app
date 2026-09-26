import { describe, expect, it } from "vitest";
import { days, erroriPagamento, lodgings } from "../itinerary";
import {
  contantiPernottamenti,
  pagamentiDelGiorno,
  testoAvviso,
  testoChip,
  testoChipPromemoria,
  testoPromemoria,
  usd,
} from "../pagamento";
import { riassuntoGiorno } from "../scheda";
import type { Lodging } from "../types";

const pg = (data: string) => pagamentiDelGiorno(data, days, lodgings);
const riassunto = (data: string) => riassuntoGiorno(days.find((d) => d.data === data)!);
const senzaImporto = (id: string) =>
  lodgings.map((l) => (l.id === id ? { ...l, pagamento: { ...l.pagamento!, importo: undefined } } : l));

describe("avvisi di pagamento (UC-02 RB-C*, UC-04 RB-8, UC-03 RB-6)", () => {
  it("formato importo", () => {
    expect(usd(197.1)).toBe("US$197,10");
    expect(usd(70)).toBe("US$70");
    expect(usd(1234.5)).toBe("US$1.234,50");
  });

  it("CA-C1 / CA-C4: 27/12 promemoria Drake, 28/12 avviso al check-in", () => {
    const p27 = pg("2026-12-27");
    expect(p27.stanotte).toBeNull();
    expect(testoPromemoria(p27.domani!.pagamento, p27.domani!.struttura)).toBe(
      "Domani serve contante: US$197,10 per Cabañas Tico Gringo",
    );
    expect(testoChipPromemoria(p27.domani!.pagamento)).toBe("Domani: contanti US$197,10");

    const p28 = pg("2026-12-28");
    expect(p28.stanotte?.checkIn).toBe(true);
    expect(testoAvviso(p28.stanotte!.pagamento)).toBe("Pagamento solo in contanti: US$197,10");
    expect(riassunto("2026-12-28").contanti && testoChip(riassunto("2026-12-28").contanti!)).toBe(
      "Solo contanti US$197,10",
    );
  });

  it("CA-C5: seconda notte a Drake, avviso nel dettaglio ma non nella scheda, nessun promemoria", () => {
    const p = pg("2026-12-29");
    expect(p.stanotte?.checkIn).toBe(false);
    expect(testoAvviso(p.stanotte!.pagamento)).toBe("Pagamento solo in contanti: US$197,10");
    expect(p.domani).toBeNull();
    expect(riassunto("2026-12-29")).toMatchObject({ contanti: null, promemoria: null });
  });

  it("30/12: promemoria deposito Nani House + solo carta di The Elements", () => {
    const p = pg("2026-12-30");
    expect(testoAvviso(p.stanotte!.pagamento)).toBe("Solo carta, niente contanti: US$178,54");
    expect(testoPromemoria(p.domani!.pagamento, p.domani!.struttura)).toBe(
      "Domani serve contante: deposito di US$70 per Nani House, restituito al check-out",
    );
    expect(riassunto("2026-12-30").contanti).toBeNull();
    expect(testoChipPromemoria(riassunto("2026-12-30").promemoria!)).toBe("Domani: contanti US$70 (deposito)");
  });

  it("confine 07/01 → 08/01 → 09/01: promemoria Kaeli, avviso, poi niente", () => {
    const p07 = pg("2027-01-07");
    expect(testoPromemoria(p07.domani!.pagamento, p07.domani!.struttura)).toBe(
      "Domani: US$141,25 in contanti (USD) o PayPal per 3 Min from SJO airport Kaeli",
    );
    const p08 = pg("2027-01-08");
    expect(testoAvviso(p08.stanotte!.pagamento)).toBe("Pagamento in contanti (USD) o PayPal: US$141,25");
    expect(testoChip(p08.stanotte!.pagamento)).toBe("Contanti o PayPal US$141,25");
    expect(p08.domani).toBeNull();
    expect(pg("2027-01-09")).toEqual({ stanotte: null, domani: null });
    expect(pg("2027-01-10")).toEqual({ stanotte: null, domani: null });
  });

  it("26/12: nessun promemoria il primo giorno, solo carta non va nella scheda", () => {
    expect(pg("2026-12-26").domani).toBeNull();
    expect(riassunto("2026-12-26")).toMatchObject({ contanti: null, promemoria: null });
  });

  it("CA6: totale contanti in /info", () => {
    expect(contantiPernottamenti(days, lodgings)).toEqual({
      righe: [
        { data: "2026-12-28", struttura: "Cabañas Tico Gringo", importo: "US$197,10", mancante: false, tipo: "solo contanti" },
        { data: "2026-12-31", struttura: "Nani House", importo: "US$70", mancante: false, tipo: "deposito, restituito al check-out" },
        { data: "2027-01-08", struttura: "3 Min from SJO airport Kaeli", importo: "US$141,25", mancante: false, tipo: "contanti o PayPal" },
      ],
      totale: "US$408,35",
      mancanti: null,
      diCui: ["di cui US$70 deposito, restituito al check-out", "di cui US$141,25 pagabili con PayPal"],
    });
  });

  it("CA-C8 / CA8: importo mancante (deposito Nani House)", () => {
    const ls = senzaImporto("lod-capodanno");
    const p30 = pagamentiDelGiorno("2026-12-30", days, ls).domani!;
    expect(testoPromemoria(p30.pagamento, p30.struttura)).toBe(
      "Domani serve contante: deposito per Nani House, importo da confermare",
    );
    expect(testoAvviso(p30.pagamento)).toBe("Deposito in contanti: importo da confermare — restituito al check-out");
    expect(testoChip(p30.pagamento)).toBe("Deposito contanti — importo da confermare");
    expect(testoChipPromemoria(p30.pagamento)).toBe("Domani: contanti — importo da confermare");

    const c = contantiPernottamenti(days, ls);
    expect(c.totale).toBe("almeno US$338,35");
    expect(c.mancanti).toBe("1 importo da confermare");
    expect(c.diCui).toEqual(["di cui US$141,25 pagabili con PayPal"]);
    expect(c.righe[1]).toMatchObject({ importo: "importo da confermare", mancante: true });
  });

  it("importo mancante per contanti e per contanti o PayPal", () => {
    const drake = senzaImporto("lod-drake").find((l) => l.id === "lod-drake")!.pagamento!;
    expect(testoAvviso(drake)).toBe("Pagamento solo in contanti: importo da confermare");
    expect(testoPromemoria(drake, "X")).toBe("Domani serve contante per X: importo da confermare");
    const kaeli = senzaImporto("lod-sjo-2").find((l) => l.id === "lod-sjo-2")!.pagamento!;
    expect(testoChip(kaeli)).toBe("Contanti o PayPal — importo da confermare");
    expect(testoPromemoria(kaeli, "X")).toBe("Domani: contanti (USD) o PayPal per X, importo da confermare");
  });

  it("CA9: nessun pernottamento con contanti", () => {
    const ls = lodgings.map((l) => (l.pagamento?.tipo === "solo_carta" ? l : { ...l, pagamento: undefined }));
    expect(contantiPernottamenti(days, ls)).toEqual({ righe: [], totale: null, mancanti: null, diCui: [] });
    expect(pagamentiDelGiorno("2026-12-27", days, ls).domani).toBeNull();
  });

  it("validazione: alternativa solo con contanti, importo > 0", () => {
    const base = lodgings[0];
    const con = (pagamento: Lodging["pagamento"]) => erroriPagamento({ ...base, pagamento });
    expect(con({ tipo: "contanti", importo: 10, valuta: "USD", alternativa: "PayPal" })).toEqual([]);
    expect(con({ tipo: "deposito_contanti", importo: 10, valuta: "USD", alternativa: "PayPal" })).toHaveLength(1);
    expect(con({ tipo: "solo_carta", importo: 0, valuta: "USD" })).toHaveLength(1);
    expect(lodgings.flatMap(erroriPagamento)).toEqual([]);
  });
});
