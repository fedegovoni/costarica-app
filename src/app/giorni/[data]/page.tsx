import Link from "next/link";
import { notFound } from "next/navigation";
import { BedDouble, MapPin, Info as InfoIcon, Compass } from "lucide-react";
import DayNav from "@/components/DayNav";
import ActivityTable from "@/components/ActivityTable";
import ContactList from "@/components/ContactList";
import StatoBadge from "@/components/StatoBadge";
import SchedaGiorno from "@/components/SchedaGiorno";
import AvvisoPagamento from "@/components/AvvisoPagamento";
import {
  attivitaOrdinate,
  days,
  getContact,
  getDay,
  getLodging,
  getPlace,
  giornoPrecedente,
  giornoSuccessivo,
  lodgings,
} from "@/lib/itinerary";
import { pagamentiDelGiorno } from "@/lib/pagamento";
import { riassuntoGiorno } from "@/lib/scheda";

export function generateStaticParams() {
  return days.map((d) => ({ data: d.data }));
}

export default async function PaginaGiorno({
  params,
}: {
  params: Promise<{ data: string }>;
}) {
  const { data } = await params;
  const day = getDay(data);
  if (!day) notFound();

  const attivita = attivitaOrdinate(day);
  const lodging = getLodging(day.lodgingId);
  const luogoPernottamento = getPlace(lodging?.placeId);
  const pagamenti = pagamentiDelGiorno(day.data, days, lodgings);
  const tappe = day.placeIds.map((id) => getPlace(id)).filter((p) => p !== undefined);
  const contattiDelGiorno = [
    ...day.contattoIds,
    ...(lodging?.contattoIds ?? []),
  ]
    .map((id) => getContact(id))
    .filter((c) => c !== undefined);

  return (
    <article className="space-y-5">
      <DayNav
        giorni={days.map((d) => ({ data: d.data, numero: d.numero }))}
        corrente={day.data}
        precedente={giornoPrecedente(day.data)?.data}
        successivo={giornoSuccessivo(day.data)?.data}
      />

      <div className="space-y-2">
        <SchedaGiorno r={riassuntoGiorno(day)} variante="intestazione" />
        {pagamenti.domani && (
          <AvvisoPagamento
            pagamento={pagamenti.domani.pagamento}
            struttura={pagamenti.domani.struttura}
            momento="domani"
            forma="blocco"
          />
        )}
        {day.note && <p className="text-sm text-inchiostro/70">{day.note}</p>}
      </div>

      <section aria-labelledby="h-attivita" className="space-y-2">
        <h2 id="h-attivita" className="text-sm font-semibold uppercase tracking-wide text-inchiostro/50">
          Attività
        </h2>
        <ActivityTable attivita={attivita} />
      </section>

      <section aria-labelledby="h-pernottamento" className="space-y-2">
        <h2
          id="h-pernottamento"
          className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-inchiostro/50"
        >
          <BedDouble size={16} aria-hidden /> Pernottamento
        </h2>
        {pagamenti.stanotte && (
          <AvvisoPagamento pagamento={pagamenti.stanotte.pagamento} momento="stanotte" forma="blocco" />
        )}
        {lodging ? (
          <div className="rounded-lg bg-white/70 p-3">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-medium">{lodging.nome}</p>
              <StatoBadge stato={lodging.statoPrenotazione} />
            </div>
            {luogoPernottamento && (
              <a
                className="mt-1 inline-flex items-center gap-1 text-sm text-oceano-600 underline"
                href={`https://www.google.com/maps/search/?api=1&query=${luogoPernottamento.coordinate.lat},${luogoPernottamento.coordinate.lng}`}
                target="_blank"
                rel="noreferrer"
              >
                <MapPin size={14} aria-hidden />
                {lodging.indirizzo ?? luogoPernottamento.nome}
              </a>
            )}
            {lodging.riferimentoPrenotazione && (
              <p className="mt-1 text-sm">
                Riferimento: <code className="select-all">{lodging.riferimentoPrenotazione}</code>
              </p>
            )}
            {lodging.note && <p className="mt-1 text-sm text-inchiostro/60">{lodging.note}</p>}
          </div>
        ) : (
          <p className="text-sm text-inchiostro/60">
            Nessun pernottamento per questa notte (si dorme in viaggio).
          </p>
        )}
      </section>

      {tappe.length > 0 && (
        <section aria-labelledby="h-posti" className="space-y-2">
          <h2
            id="h-posti"
            className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-inchiostro/50"
          >
            <Compass size={16} aria-hidden /> Il posto
          </h2>
          {tappe.map((p) => (
            <div key={p.id} className="rounded-lg bg-white/70 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium">{p.nome}</p>
                <Link href={`/mappa?tappa=${p.id}`} className="text-xs text-oceano-600 underline">
                  Vedi sulla mappa
                </Link>
              </div>
              {p.descrizione && <p className="mt-1 text-sm text-inchiostro/70">{p.descrizione}</p>}

              {p.infoUtili.length > 0 && (
                <div className="mt-3">
                  <h3 className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-inchiostro/50">
                    <InfoIcon size={13} aria-hidden /> Info utili
                  </h3>
                  <ul className="mt-1 space-y-1 text-sm">
                    {p.infoUtili.map((i, idx) => (
                      <li key={idx}>
                        {i.testo}{" "}
                        <span className="text-xs text-inchiostro/50">
                          (fonte: {i.fonte.nome}, {i.fonte.raccoltoIl})
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {p.luoghiDiInteresse.length > 0 && (
                <div className="mt-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-inchiostro/50">
                    Luoghi di interesse
                  </h3>
                  <ul className="mt-1 list-disc pl-5 text-sm">
                    {p.luoghiDiInteresse.map((l) => (
                      <li key={l.nome}>
                        {l.nome}
                        {l.note && <span className="text-inchiostro/60"> — {l.note}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      <section aria-labelledby="h-contatti" className="space-y-2">
        <h2 id="h-contatti" className="text-sm font-semibold uppercase tracking-wide text-inchiostro/50">
          Contatti del giorno
        </h2>
        <ContactList contatti={contattiDelGiorno} />
        <p className="text-xs text-inchiostro/50">
          I numeri di emergenza e i recapiti generali sono in{" "}
          <Link href="/info" className="underline">
            Informazioni di viaggio
          </Link>
          .
        </p>
      </section>
    </article>
  );
}
