"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { CalendarCheck } from "lucide-react";

/**
 * "Oggi" non può essere calcolato a build time: la pagina è statica e la data
 * resterebbe congelata. Si legge dal browser — che qui è la sorgente esterna —
 * sempre nel fuso del viaggio, senza setState dentro un effetto.
 */
const sottoscrivi = () => () => {};

function dataDiOggi(fusoOrario: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: fusoOrario,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export default function VaiAOggi({
  fusoOrario,
  giorni,
}: {
  fusoOrario: string;
  giorni: { data: string; numero: number }[];
}) {
  const oggiIso = useSyncExternalStore(
    sottoscrivi,
    () => dataDiOggi(fusoOrario),
    () => null,
  );

  const oggi = oggiIso ? giorni.find((g) => g.data === oggiIso) : undefined;
  if (!oggi) return null;

  return (
    <Link
      href={`/giorni/${oggi.data}`}
      className="inline-flex items-center gap-2 rounded-md bg-giungla-500 px-4 py-3 font-medium text-white min-h-[48px]"
    >
      <CalendarCheck size={18} aria-hidden />
      Vai a oggi — giorno {oggi.numero}
    </Link>
  );
}
