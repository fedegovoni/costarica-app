import Link from "next/link";
import { MapPin } from "lucide-react";
import type { Activity } from "@/lib/types";
import { getPlace } from "@/lib/itinerary";
import { intervalloOrario } from "@/lib/format";
import StatoBadge from "./StatoBadge";

const ETICHETTA_TIPO: Record<Activity["tipo"], string> = {
  spostamento: "Spostamento",
  visita: "Visita",
  tour: "Tour",
  volo: "Volo",
  traghetto: "Traghetto",
  pasto: "Pasto",
  relax: "Relax",
  logistica: "Logistica",
};

export default function ActivityTable({ attivita }: { attivita: Activity[] }) {
  if (attivita.length === 0) {
    return (
      <p className="text-sm text-inchiostro/60">
        Nessuna attività pianificata per questo giorno.
      </p>
    );
  }

  return (
    <>
      {/* Desktop: tabella. */}
      <table className="hidden sm:table w-full text-sm border-separate border-spacing-y-1">
        <caption className="sr-only">Attività pianificate, in ordine di inizio</caption>
        <thead>
          <tr className="text-left text-xs uppercase tracking-wide text-inchiostro/50">
            <th scope="col" className="px-3 py-1 w-36">Orario</th>
            <th scope="col" className="px-3 py-1 w-28">Tipo</th>
            <th scope="col" className="px-3 py-1">Attività</th>
          </tr>
        </thead>
        <tbody>
          {attivita.map((a) => {
            const place = getPlace(a.placeId);
            return (
              <tr key={a.id} className="bg-white/70 align-top">
                <td className="px-3 py-2 rounded-l-lg font-medium tabular-nums whitespace-nowrap">
                  {intervalloOrario(a.oraInizio, a.oraFine)}
                </td>
                <td className="px-3 py-2 text-inchiostro/60">{ETICHETTA_TIPO[a.tipo]}</td>
                <td className="px-3 py-2 rounded-r-lg">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{a.titolo}</span>
                    <StatoBadge stato={a.statoPrenotazione} />
                  </div>
                  {place && (
                    <Link
                      href={`/mappa?tappa=${place.id}`}
                      className="mt-1 inline-flex items-center gap-1 text-xs text-oceano-600 underline"
                    >
                      <MapPin size={12} aria-hidden />
                      {place.nome}
                    </Link>
                  )}
                  {a.note && <p className="mt-1 text-inchiostro/60">{a.note}</p>}
                  {a.riferimentoPrenotazione && (
                    <p className="mt-1 text-xs">
                      Riferimento: <code className="select-all">{a.riferimentoPrenotazione}</code>
                    </p>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Mobile: schede in colonna, non una tabella rimpicciolita. */}
      <ul className="sm:hidden space-y-2">
        {attivita.map((a) => {
          const place = getPlace(a.placeId);
          return (
            <li key={a.id} className="bg-white/70 rounded-lg p-3">
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-semibold tabular-nums">
                  {intervalloOrario(a.oraInizio, a.oraFine)}
                </span>
                <span className="text-xs text-inchiostro/50">{ETICHETTA_TIPO[a.tipo]}</span>
              </div>
              <p className="mt-1 font-medium">{a.titolo}</p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <StatoBadge stato={a.statoPrenotazione} />
                {place && (
                  <Link
                    href={`/mappa?tappa=${place.id}`}
                    className="inline-flex items-center gap-1 text-xs text-oceano-600 underline"
                  >
                    <MapPin size={12} aria-hidden />
                    {place.nome}
                  </Link>
                )}
              </div>
              {a.note && <p className="mt-1 text-sm text-inchiostro/60">{a.note}</p>}
              {a.riferimentoPrenotazione && (
                <p className="mt-1 text-xs">
                  Riferimento: <code className="select-all">{a.riferimentoPrenotazione}</code>
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
