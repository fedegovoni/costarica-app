import { describe, expect, it } from "vitest";
import { attivitaOrdinate, days, getDay, tappeDellItinerario, trip } from "../itinerary";
import { dataCompatta, intervalloOrario } from "../format";

describe("itinerario", () => {
  it("copre tutte le date del viaggio senza buchi né duplicati", () => {
    const date = days.map((d) => d.data);
    expect(new Set(date).size).toBe(date.length);
    expect(date[0]).toBe(trip.dataInizio);
    expect(date[date.length - 1]).toBe(trip.dataFine);

    for (let i = 1; i < date.length; i++) {
      const atteso = new Date(Date.parse(date[i - 1]) + 86_400_000)
        .toISOString()
        .slice(0, 10);
      expect(date[i]).toBe(atteso);
    }
  });

  it("numera i giorni in modo progressivo a partire da 1", () => {
    expect(days.map((d) => d.numero)).toEqual(days.map((_, i) => i + 1));
  });

  it("ordina le attività per ora di inizio e non scarta quelle senza orario", () => {
    for (const d of days) {
      const ordinate = attivitaOrdinate(d);
      expect(ordinate).toHaveLength(d.activities.length);

      const conOrario = ordinate.filter((a) => a.oraInizio).map((a) => a.oraInizio!);
      expect(conOrario).toEqual([...conOrario].sort());

      const primaSenzaOrario = ordinate.findIndex((a) => !a.oraInizio);
      if (primaSenzaOrario >= 0) {
        expect(ordinate.slice(primaSenzaOrario).every((a) => !a.oraInizio)).toBe(true);
      }
    }
  });

  it("associa ogni tappa della mappa a un giorno esistente", () => {
    const tappe = tappeDellItinerario();
    expect(tappe.length).toBeGreaterThan(0);
    for (const { place, day } of tappe) {
      expect(getDay(day.data)).toBeDefined();
      expect(place.coordinate.lat).toBeGreaterThan(5);
      expect(place.coordinate.lat).toBeLessThan(12);
      expect(place.coordinate.lng).toBeLessThan(-82);
      expect(place.coordinate.lng).toBeGreaterThan(-86);
    }
  });

  it("non lascia il giorno del rientro senza pernottamento non dichiarato", () => {
    const rientro = getDay("2027-01-09");
    expect(rientro).toBeDefined();
    expect(rientro!.lodgingId).toBeNull();
    expect(rientro!.note).toContain("volo");
  });
});

describe("formattazione", () => {
  it("formatta le date senza slittamenti di fuso", () => {
    expect(dataCompatta("2026-12-26")).toBe("26/12");
    expect(dataCompatta("2027-01-01")).toBe("01/01");
  });

  it("rende leggibile un'attività senza ora di fine", () => {
    expect(intervalloOrario("12:30", "17:00")).toBe("12:30 – 17:00");
    expect(intervalloOrario("12:30", null)).toBe("12:30");
    expect(intervalloOrario(null, "10:00")).toBe("entro 10:00");
    expect(intervalloOrario(null, null)).toBe("orario da definire");
  });
});
