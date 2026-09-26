import { describe, expect, it } from "vitest";
import { getDay } from "../itinerary";
import {
  pernottamento,
  riassuntoAttivita,
  riassuntoGiorno,
  soggiorniDellaTappa,
  spostamento,
} from "../scheda";
import { dataScheda, dataSchedaEstesa } from "../format";
import type { Day } from "../types";

const giorno = (data: string) => {
  const d = getDay(data);
  if (!d) throw new Error(`giorno ${data} assente`);
  return d;
};

describe("scheda del giorno (UC-04)", () => {
  it("RB-1: data con giorno della settimana e anno", () => {
    expect(dataScheda("2026-12-26")).toBe("sab 26/12/2026");
    expect(dataScheda("2027-01-04")).toBe("lun 04/01/2027");
    expect(dataSchedaEstesa("2026-12-30")).toBe("mercoledì 30/12/2026");
  });

  it("CA2: 30/12 da Drake a Dominical via Sierpe e Térraba, in auto e barca", () => {
    expect(spostamento(giorno("2026-12-30"))).toEqual({
      da: "Bahía Drake",
      a: "Dominical / Dominicalito / Uvita",
      via: ["Sierpe", "Térraba"],
      mezzi: ["auto", "barca"],
    });
  });

  it("CA3: 29/12 nessuno spostamento", () => {
    expect(spostamento(giorno("2026-12-29"))).toEqual({
      testo: "Nessuno spostamento: resti a Bahía Drake",
      via: [],
      mezzi: [],
    });
  });

  it("CA4: 26/12 tre voli verso SJO, nel riassunto il ritiro auto ma nessun volo", () => {
    const s = spostamento(giorno("2026-12-26"));
    expect(s).toMatchObject({ da: "3 voli", a: "San José / Alajuela (aeroporto SJO)" });
    expect(s.mezzi).toEqual(["auto", "volo"]);
    const r = riassuntoAttivita(giorno("2026-12-26"));
    expect(r.voci).toEqual([{ ora: "22:30", titolo: "Ritiro auto a noleggio — AVIS aeroporto SJO" }]);
  });

  it("CA5 e A3: 09/01 notte in volo, 10/01 rientro con 2 voli", () => {
    const g15 = giorno("2027-01-09");
    expect(pernottamento(g15)).toEqual({ testo: "Nessun pernottamento — notte in volo" });
    expect(spostamento(g15)).toMatchObject({ da: "San José / Alajuela (aeroporto SJO)", a: "2 voli" });

    const g16 = giorno("2027-01-10");
    expect(pernottamento(g16)).toEqual({ testo: "Nessun pernottamento — rientro" });
    expect(spostamento(g16)).toMatchObject({ testo: "2 voli" });
    expect(riassuntoAttivita(g16).vuoto).toBe("Solo voli");
  });

  it("CA6: 28/12 voci senza orario e 2 da prenotare", () => {
    const r = riassuntoAttivita(giorno("2026-12-28"));
    expect(r.voci.every((v) => v.ora === null)).toBe(true);
    expect(r.daPrenotare).toBe(2);
  });

  it("CA7: massimo 3 voci, poi +K altre; trasferimenti esclusi ma contati", () => {
    const base = giorno("2026-12-29");
    const finto: Day = {
      ...base,
      activities: [
        { id: "a", titolo: "A", tipo: "visita", statoPrenotazione: "proposta", oraInizio: "15:00" },
        { id: "b", titolo: "B", tipo: "pasto", statoPrenotazione: "non_richiesta" },
        { id: "c", titolo: "C", tipo: "spostamento", statoPrenotazione: "da_prenotare", oraInizio: "08:00" },
        { id: "d", titolo: "D", tipo: "tour", statoPrenotazione: "da_prenotare", oraInizio: "09:00" },
        { id: "e", titolo: "E", tipo: "relax", statoPrenotazione: "non_richiesta" },
        { id: "f", titolo: "F", tipo: "logistica", statoPrenotazione: "non_richiesta" },
      ],
    };
    const r = riassuntoAttivita(finto);
    expect(r.voci.map((v) => v.titolo)).toEqual(["D", "A", "B"]);
    expect(r.altre).toBe(2);
    expect(r.daPrenotare).toBe(2);
    expect(r.daDecidere).toBe(1);
    expect(riassuntoAttivita({ ...base, activities: [] }).vuoto).toBe("Nessuna attività pianificata");
  });

  it("CA8: La Fortuna, arrivo 02/01 partenza 04/01, giorno 8", () => {
    expect(soggiorniDellaTappa("la-fortuna")).toEqual({
      soggiorni: [{ arrivo: "2027-01-02", numeroArrivo: 8, partenza: "2027-01-04" }],
      passaggi: [],
    });
  });

  it("CA9: San José/Alajuela ha due soggiorni", () => {
    expect(soggiorniDellaTappa("sjo-alajuela").soggiorni).toEqual([
      { arrivo: "2026-12-26", numeroArrivo: 1, partenza: "2026-12-27" },
      { arrivo: "2027-01-08", numeroArrivo: 14, partenza: "2027-01-09" },
    ]);
  });

  it("CA10: Sierpe è di passaggio il 28/12 e il 30/12", () => {
    expect(soggiorniDellaTappa("sierpe")).toEqual({
      soggiorni: [],
      passaggi: [
        { data: "2026-12-28", numero: 3 },
        { data: "2026-12-30", numero: 5 },
      ],
    });
  });

  it("privacy: il riassunto non contiene riferimenti di prenotazione", () => {
    for (const data of ["2026-12-26", "2027-01-09", "2027-01-10"]) {
      const d = giorno(data);
      const json = JSON.stringify(riassuntoGiorno(d));
      for (const a of d.activities) {
        if (a.riferimentoPrenotazione) expect(json).not.toContain(a.riferimentoPrenotazione);
      }
    }
  });
});
