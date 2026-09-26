"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import {
  BedDouble,
  CalendarCheck,
  CalendarClock,
  Car,
  ListChecks,
  Plane,
  Route,
  Ship,
  type LucideIcon,
} from "lucide-react";
import StatoBadge from "@/components/StatoBadge";
import AvvisoPagamento from "@/components/AvvisoPagamento";
import { dataScheda, dataSchedaEstesa } from "@/lib/format";
import { useOggi } from "@/lib/oggi";
import type { Mezzo, RiassuntoGiorno } from "@/lib/scheda";

const MEZZI: Record<Mezzo, LucideIcon> = { auto: Car, barca: Ship, volo: Plane };

function Riga({ Icon, etichetta, children }: { Icon: LucideIcon; etichetta: string; children: ReactNode }) {
  return (
    <div className="flex gap-2">
      <dt className="flex shrink-0 items-start gap-2 pt-0.5">
        <Icon size={18} aria-hidden className="shrink-0 text-inchiostro/70" />
        <span className="sr-only sm:not-sr-only sm:w-32 sm:text-xs sm:font-semibold sm:uppercase sm:tracking-wide sm:text-inchiostro/70">
          {etichetta}
        </span>
      </dt>
      <dd className="min-w-0 flex-1 text-sm text-inchiostro">{children}</dd>
    </div>
  );
}

/**
 * Scheda riassuntiva del giorno (UC-04, design/scheda-giorno.md): stessa
 * scheda in /giorni, nel dettaglio, sotto la mappa e nella card del marker.
 */
export default function SchedaGiorno({
  r,
  variante,
}: {
  r: RiassuntoGiorno;
  variante: "link" | "intestazione" | "compatta";
}) {
  const oggi = useOggi(r.fusoOrario) === r.data;
  const compatta = variante === "compatta";
  const Titolo = variante === "intestazione" ? "h1" : variante === "link" ? "h2" : "h3";
  const { pernottamento: p, spostamento: s, attivita: a } = r;
  // Eccezione a RB-6: nell'intestazione del dettaglio gli avvisi sono già estesi.
  const contanti = variante === "intestazione" ? null : r.contanti;
  const promemoria = variante === "intestazione" ? null : r.promemoria;

  return (
    <article
      className={`relative rounded-lg bg-white/70 ${compatta ? "p-2" : "p-3"} ${
        variante === "link"
          ? "hover:bg-white has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-oceano-500"
          : ""
      } ${oggi ? "ring-2 ring-giungla-500" : ""}`}
    >
      <header className="flex items-start gap-3">
        <span
          aria-hidden
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-giungla-700 text-xs font-bold text-white"
        >
          {r.numero}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-semibold tabular-nums text-inchiostro">
              Giorno {r.numero}
              {variante === "intestazione" && ` di ${r.totaleGiorni}`} · {dataScheda(r.data)}
            </p>
            <Titolo className={variante === "intestazione" ? "text-xl font-semibold" : "font-medium"}>
              {variante === "link" ? (
                <Link
                  href={`/giorni/${r.data}`}
                  aria-label={`Giorno ${r.numero}, ${dataSchedaEstesa(r.data)}: ${r.titolo}`}
                  aria-current={oggi ? "date" : undefined}
                  className="after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none"
                >
                  {r.titolo}
                </Link>
              ) : (
                r.titolo
              )}
            </Titolo>
          </div>
          {(oggi || r.proposta) && (
            <div className="flex shrink-0 flex-wrap gap-2">
              {oggi && (
                <span className="inline-flex items-center gap-1 rounded-full bg-giungla-500 px-2 py-0.5 text-xs font-medium text-white">
                  <CalendarCheck size={13} aria-hidden />
                  Oggi
                </span>
              )}
              {r.proposta && <StatoBadge stato="proposta" />}
            </div>
          )}
        </div>
      </header>

      <dl className={compatta ? "mt-1 space-y-1" : "mt-2 space-y-2"}>
        {promemoria && (
          <Riga Icon={CalendarClock} etichetta="Promemoria">
            <AvvisoPagamento pagamento={promemoria} momento="domani" forma="chip" />
          </Riga>
        )}

        <Riga Icon={BedDouble} etichetta="Pernottamento">
          {"testo" in p ? (
            <span className="text-inchiostro/70">{p.testo}</span>
          ) : (
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-medium">{p.nome}</span>
              <StatoBadge stato={p.stato} />
              {contanti && <AvvisoPagamento pagamento={contanti} momento="stanotte" forma="chip" />}
            </span>
          )}
        </Riga>

        <Riga Icon={Route} etichetta="Spostamento">
          <p>
            {"testo" in s ? (
              s.testo
            ) : (
              <>
                {s.da} <span aria-hidden>→</span>
                <span className="sr-only">verso</span> {s.a}
              </>
            )}
          </p>
          {s.via.length > 0 && <p className="text-inchiostro/70">via {s.via.join(", ")}</p>}
          {s.mezzi.length > 0 && (
            <p className="flex flex-wrap gap-x-3">
              {s.mezzi.map((m) => {
                const Icon = MEZZI[m];
                return (
                  <span key={m} className="inline-flex items-center gap-1 text-xs">
                    <Icon size={16} aria-hidden />
                    {m}
                  </span>
                );
              })}
            </p>
          )}
        </Riga>

        <Riga Icon={ListChecks} etichetta="Attività">
          {a.vuoto && <p className="text-inchiostro/70">{a.vuoto}</p>}
          {/* Righe, non <li>: la scheda sta già dentro un elenco di giorni. */}
          {a.voci.map((v, i) => (
            <p key={i} className="truncate" title={v.titolo}>
              {v.ora && <span className="inline-block w-12 font-medium tabular-nums">{v.ora}</span>}
              {v.titolo}
            </p>
          ))}
          {a.altre > 0 && (
            <p className="text-xs text-inchiostro/70">
              +{a.altre} {a.altre === 1 ? "altra" : "altre"}
            </p>
          )}
          {(a.daPrenotare > 0 || a.daDecidere > 0) && (
            <p className="mt-1 flex flex-wrap gap-2">
              {a.daPrenotare > 0 && <StatoBadge stato="da_prenotare" conteggio={a.daPrenotare} />}
              {a.daDecidere > 0 && <StatoBadge stato="proposta" conteggio={a.daDecidere} />}
            </p>
          )}
        </Riga>
      </dl>
    </article>
  );
}
