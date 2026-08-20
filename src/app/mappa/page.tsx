import { Suspense } from "react";
import Link from "next/link";
import MapView, { type Tappa } from "@/components/MapView";
import { tappeDellItinerario } from "@/lib/itinerary";
import { dataBreve } from "@/lib/format";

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
    titoloGiorno: day.titolo,
  }));

  return (
    <section className="space-y-4">
      <header>
        <h1 className="text-xl font-semibold">Mappa dell&apos;itinerario</h1>
        <p className="text-sm text-inchiostro/60">
          Ogni pallino è una tappa, numerata con il giorno di viaggio. Toccalo per aprire il
          dettaglio di quel giorno.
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
          Tappe in ordine di visita
        </h2>
        <ol className="mt-2 grid gap-2 sm:grid-cols-2">
          {tappe.map((t) => (
            <li key={t.id}>
              <Link
                href={`/giorni/${t.dataGiorno}`}
                className="flex items-center gap-3 rounded-lg bg-white/70 p-3 min-h-[56px]"
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-giungla-700 text-xs font-bold text-white">
                  {t.numeroGiorno}
                </span>
                <span>
                  <span className="block font-medium">{t.nome}</span>
                  <span className="block text-xs text-inchiostro/60">
                    {dataBreve(t.dataGiorno)} · {t.regione}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
