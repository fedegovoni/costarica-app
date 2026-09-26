import { Suspense } from "react";
import MapView, { type Tappa } from "@/components/MapView";
import SchedaGiorno from "@/components/SchedaGiorno";
import { days, tappeDellItinerario } from "@/lib/itinerary";
import { riassuntoGiorno, soggiorniDellaTappa } from "@/lib/scheda";

export const metadata = { title: "Mappa — Costa Rica 2026/27" };

export default function PaginaMappa() {
  const tappe: Tappa[] = tappeDellItinerario().map(({ place, day }) => ({
    id: place.id,
    nome: place.nome,
    regione: place.regione,
    lat: place.coordinate.lat,
    lng: place.coordinate.lng,
    numeroGiorno: day.numero,
    dataGiorno: day.data,
    scheda: riassuntoGiorno(day),
    ...soggiorniDellaTappa(place.id),
  }));

  return (
    <section className="space-y-4">
      <header>
        <h1 className="text-xl font-semibold">Mappa dell&apos;itinerario</h1>
        <p className="text-sm text-inchiostro/60">
          Ogni pallino è una tappa, numerata con il primo giorno in cui ci si passa. Toccalo per
          vedere quando si arriva e quando si riparte.
        </p>
      </header>

      <Suspense
        fallback={<div className="h-[55dvh] sm:h-[65dvh] w-full rounded-xl bg-sabbia-100" />}
      >
        <MapView tappe={tappe} />
      </Suspense>

      {/* Elenco sempre presente: è anche il fallback quando le tile non caricano. */}
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-inchiostro/50">
          Giorni del viaggio
        </h2>
        <ol className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {days.map((d) => (
            <li key={d.data} className="min-w-0">
              <SchedaGiorno r={riassuntoGiorno(d)} variante="link" />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
