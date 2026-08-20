import Link from "next/link";
import VaiAOggi from "@/components/VaiAOggi";
import StatoBadge from "@/components/StatoBadge";
import { days, getLodging, trip } from "@/lib/itinerary";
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
        {days.map((d) => {
          const lodging = getLodging(d.lodgingId);
          return (
            <li key={d.data}>
              <Link
                href={`/giorni/${d.data}`}
                className="flex items-start gap-3 rounded-lg bg-white/70 p-3 min-h-[64px]"
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-giungla-700 text-xs font-bold text-white">
                  {d.numero}
                </span>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{d.titolo}</span>
                    {d.stato === "proposta" && <StatoBadge stato="proposta" />}
                  </span>
                  <span className="block text-xs text-inchiostro/60">
                    {dataEstesa(d.data)}
                    {lodging ? ` · 🛏️ ${lodging.nome}` : " · 🛏️ in viaggio"}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
