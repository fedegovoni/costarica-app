"use client";

import Link from "next/link";
import { CalendarCheck } from "lucide-react";
import { useOggi } from "@/lib/oggi";

export default function VaiAOggi({
  fusoOrario,
  giorni,
}: {
  fusoOrario: string;
  giorni: { data: string; numero: number }[];
}) {
  const oggiIso = useOggi(fusoOrario);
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
