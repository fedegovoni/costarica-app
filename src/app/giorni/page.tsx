import VaiAOggi from "@/components/VaiAOggi";
import SchedaGiorno from "@/components/SchedaGiorno";
import { days, trip } from "@/lib/itinerary";
import { riassuntoGiorno } from "@/lib/scheda";
import { dataEstesa } from "@/lib/format";

export const metadata = { title: "Giorni — Costa Rica 2026/27" };

export default function IndiceGiorni() {
  return (
    <section className="space-y-4">
      <header>
        <h1 className="text-xl font-semibold">Giorno per giorno</h1>
        <p className="text-sm text-inchiostro/60">
          {days.length} giorni, dal {dataEstesa(trip.dataInizio)} al {dataEstesa(trip.dataFine)}.
        </p>
      </header>

      <VaiAOggi
        fusoOrario={trip.fusoOrario}
        giorni={days.map((d) => ({ data: d.data, numero: d.numero }))}
      />

      <ol className="space-y-2">
        {days.map((d) => (
          <li key={d.data}>
            <SchedaGiorno r={riassuntoGiorno(d)} variante="link" />
          </li>
        ))}
      </ol>
    </section>
  );
}
