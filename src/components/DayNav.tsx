"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { dataCompatta } from "@/lib/format";

type Voce = { data: string; numero: number };

export default function DayNav({
  giorni,
  corrente,
  precedente,
  successivo,
}: {
  giorni: Voce[];
  corrente: string;
  precedente?: string;
  successivo?: string;
}) {
  const router = useRouter();

  return (
    <div className="flex items-center gap-2">
      {precedente ? (
        <Link
          href={`/giorni/${precedente}`}
          aria-label="Giorno precedente"
          className="rounded-md bg-white/70 p-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
        >
          <ChevronLeft size={20} aria-hidden />
        </Link>
      ) : (
        <span
          aria-hidden
          className="rounded-md bg-white/30 p-2 min-h-[44px] min-w-[44px] flex items-center justify-center text-inchiostro/30"
        >
          <ChevronLeft size={20} />
        </span>
      )}

      <label className="sr-only" htmlFor="salta-a-giorno">
        Salta a un giorno
      </label>
      <select
        id="salta-a-giorno"
        value={corrente}
        onChange={(e) => router.push(`/giorni/${e.target.value}`)}
        className="flex-1 rounded-md bg-white/70 px-3 py-2 min-h-[44px] text-sm"
      >
        {giorni.map((g) => (
          <option key={g.data} value={g.data}>
            Giorno {g.numero} — {dataCompatta(g.data)}
          </option>
        ))}
      </select>

      {successivo ? (
        <Link
          href={`/giorni/${successivo}`}
          aria-label="Giorno successivo"
          className="rounded-md bg-white/70 p-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
        >
          <ChevronRight size={20} aria-hidden />
        </Link>
      ) : (
        <span
          aria-hidden
          className="rounded-md bg-white/30 p-2 min-h-[44px] min-w-[44px] flex items-center justify-center text-inchiostro/30"
        >
          <ChevronRight size={20} />
        </span>
      )}
    </div>
  );
}
