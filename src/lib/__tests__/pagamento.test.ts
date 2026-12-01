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
import type { Lodging, Pagamento } from "../types";

const pg = (data: string) => pagamentiDelGiorno(data, days, lodgings);
const riassunto = (data: string) => riassuntoGiorno(days.find((d) => d.data === data)!);
const senzaImporto = (id: string) =>
  lodgings.map((l) => (l.id === id ? { ...l, pagamento: { ...l.pagamento!, importo: undefined } } : l));
/** Deposito e PayPal non sono più nei dati reali (verifica del 29/11): li si prova con un pagamento finto. */
const conPagamento = (id: string, pagamento: Pagamento): Lodging[] =>
  lodgings.map((l) => (l.id === id ? { ...l, pagamento } : l));

describe("avvisi di pagamento (UC-02 RB-C*, UC-04 RB-8, UC-03 RB-6)", () => {
  it("formato importo", () => {
    expect(usd(197.1)).toBe("US$197,10");
    expect(usd(70)).toBe("US$70");
    expect(usd(1234.5)).toBe("US$1.234,50");
  });

  it("CA-C1 / CA-C4: 26/12 promemoria Drake, 27/12 avviso al check-in", () => {
    const p26 = pg("2026-12-26");
    expect(testoPromemoria(p26.domani!.pagamento, p26.domani!.struttura)).toBe(
      "Domani serve contante: US$242,30 per Cabañas Tico Gringo",
    );
    expect(testoChipPromemoria(p26.domani!.pagamento)).toBe("Domani: contanti US$242,30");

    const p27 = pg("2026-12-27");
    expect(p27.stanotte?.checkIn).toBe(true);
    expect(testoAvviso(p27.stanotte!.pagamento)).toBe("Pagamento solo in contanti: US$242,30");
    expect(riassunto("2026-12-27").contanti && testoChip(riassunto("2026-12-27").contanti!)).toBe(
      "Solo contanti US$242,30",
    );
  });

  it("CA-C5: seconda notte a Drake, avviso nel dettaglio ma non nella scheda, nessun promemoria", () => {
    const p = pg("2026-12-28");
    expect(p.stanotte?.checkIn).toBe(false);
    expect(testoAvviso(p.stanotte!.pagamento)).toBe("Pagamento solo in contanti: US$242,30");
    expect(p.domani).toBeNull();
    expect(riassunto("2026-12-28")).toMatchObject({ contanti: null, promemoria: null });
  });

  it("29/12 solo carta di La Parcela, 30/12 nessun promemoria: Capodanno pagato su Airbnb", () => {
    expect(testoAvviso(pg("2026-12-29").stanotte!.pagamento)).toBe("Solo carta, niente contanti: US$113");
    expect(pg("2026-12-30").domani).toBeNull();
    expect(riassunto("2026-12-30")).toMatchObject({ contanti: null, promemoria: null });
  });

  it("deposito in contanti (fixture): promemoria il giorno prima", () => {
    const ls = conPagamento("lod-capodanno", { tipo: "deposito_contanti", importo: 70, valuta: "USD" });
    const p = pagamentiDelGiorno("2026-12-30", days, ls).domani!;
    expect(testoPromemoria(p.pagamento, p.struttura)).toBe(
      "Domani serve contante: deposito di US$70 per London Themed Cabin, restituito al check-out",
    );
    expect(testoChipPromemoria(p.pagamento)).toBe("Domani: contanti US$70 (deposito)");
  });

  it("confine 07/01 → 08/01 → 09/01: Novatriana solo carta, nessun promemoria, poi niente", () => {
    expect(pg("2027-01-07").domani).toBeNull();
    const p08 = pg("2027-01-08");
    expect(testoAvviso(p08.stanotte!.pagamento)).toBe("Solo carta, niente contanti: US$151,36");
    expect(p08.domani).toBeNull();
    expect(pg("2027-01-09")).toEqual({ stanotte: null, domani: null });
    expect(pg("2027-01-10")).toEqual({ stanotte: null, domani: null });
  });

  it("contanti o PayPal (fixture): promemoria, avviso e chip", () => {
    const ls = conPagamento("lod-sjo-2", { tipo: "contanti", importo: 141.25, valuta: "USD", alternativa: "PayPal" });
    const p07 = pagamentiDelGiorno("2027-01-07", days, ls).domani!;
    expect(testoPromemoria(p07.pagamento, p07.struttura)).toBe(
      "Domani: US$141,25 in contanti (USD) o PayPal per Condominio Novatriana - SJO Airport",
    );
    const p08 = pagamentiDelGiorno("2027-01-08", days, ls).stanotte!;
    expect(testoAvviso(p08.pagamento)).toBe("Pagamento in contanti (USD) o PayPal: US$141,25");
    expect(testoChip(p08.pagamento)).toBe("Contanti o PayPal US$141,25");
  });

  it("26/12: solo carta (Hilton) non va nella scheda, il promemoria Drake sì", () => {
    expect(riassunto("2026-12-26").contanti).toBeNull();
    expect(riassunto("2026-12-26").promemoria).not.toBeNull();
  });

  it("CA6: totale contanti in /info", () => {
    expect(contantiPernottamenti(days, lodgings)).toEqual({
      righe: [
        { data: "2026-12-27", struttura: "Cabañas Tico Gringo", importo: "US$242,30", mancante: false, tipo: "solo contanti" },
      ],
      totale: "US$242,30",
      mancanti: null,
      diCui: [],
    });
  });

  it("CA-C8 / CA8: importo mancante (deposito, fixture)", () => {
    const ls = conPagamento("lod-capodanno", { tipo: "deposito_contanti", valuta: "USD" });
    const p30 = pagamentiDelGiorno("2026-12-30", days, ls).domani!;
    expect(testoPromemoria(p30.pagamento, p30.struttura)).toBe(
      "Domani serve contante: deposito per London Themed Cabin, importo da confermare",
    );
    expect(testoAvviso(p30.pagamento)).toBe("Deposito in contanti: importo da confermare — restituito al check-out");
    expect(testoChip(p30.pagamento)).toBe("Deposito contanti — importo da confermare");
    expect(testoChipPromemoria(p30.pagamento)).toBe("Domani: contanti — importo da confermare");

    const c = contantiPernottamenti(days, ls);
    expect(c.totale).toBe("almeno US$242,30");
    expect(c.mancanti).toBe("1 importo da confermare");
    expect(c.diCui).toEqual([]);
    expect(c.righe[1]).toMatchObject({ importo: "importo da confermare", mancante: true });
  });

  it("importo mancante per contanti e per contanti o PayPal", () => {
    const drake = senzaImporto("lod-drake").find((l) => l.id === "lod-drake")!.pagamento!;
    expect(testoAvviso(drake)).toBe("Pagamento solo in contanti: importo da confermare");
    expect(testoPromemoria(drake, "X")).toBe("Domani serve contante per X: importo da confermare");
    const paypal: Pagamento = { tipo: "contanti", valuta: "USD", alternativa: "PayPal" };
    expect(testoChip(paypal)).toBe("Contanti o PayPal — importo da confermare");
    expect(testoPromemoria(paypal, "X")).toBe("Domani: contanti (USD) o PayPal per X, importo da confermare");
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
