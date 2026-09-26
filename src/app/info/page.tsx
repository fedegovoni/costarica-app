import { Plane, Car, ShieldCheck, Users, PhoneCall, Banknote } from "lucide-react";
import ContactList from "@/components/ContactList";
import DatoRiservato from "@/components/DatoRiservato";
import { contacts, days, lodgings, trip } from "@/lib/itinerary";
import { contantiPernottamenti } from "@/lib/pagamento";
import { getTripPrivate } from "@/lib/private";
import { dataBreve, dataScheda, intervalloOrario } from "@/lib/format";

export const metadata = { title: "Informazioni di viaggio — Costa Rica 2026/27" };

function Sezione({
  id,
  titolo,
  Icon,
  children,
}: {
  id: string;
  titolo: string;
  Icon: React.ComponentType<{ size?: number; "aria-hidden"?: boolean }>;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="space-y-2">
      <h2
        id={id}
        className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-inchiostro/50"
      >
        <Icon size={16} aria-hidden /> {titolo}
      </h2>
      {children}
    </section>
  );
}

export default function PaginaInfo() {
  const privati = getTripPrivate();
  const emergenze = contacts.filter(
    (c) => c.ruolo === "emergenza" || c.ruolo === "consolato",
  );
  const contanti = contantiPernottamenti(days, lodgings);
  const voliDelViaggio = days.flatMap((d) =>
    d.activities.filter((a) => a.tipo === "volo").map((a) => ({ ...a, data: d.data })),
  );

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold">Informazioni di viaggio</h1>
        <p className="text-sm text-inchiostro/60">
          {dataBreve(trip.dataInizio)} → {dataBreve(trip.dataFine)} · fuso {trip.fusoOrario}
        </p>
      </header>

      {!privati && (
        <p className="rounded-md bg-ambra-100 px-3 py-2 text-sm text-ambra-600">
          I dati personali non sono presenti su questa installazione. Copia{" "}
          <code>content/trip-private.example.json</code> in{" "}
          <code>content/private/trip-private.json</code> e compilalo.
        </p>
      )}

      <Sezione id="h-partecipanti" titolo="Partecipanti" Icon={Users}>
        {privati ? (
          <ul className="space-y-2">
            {privati.travelers.map((t) => (
              <li key={t.id} className="rounded-lg bg-white/70 p-3">
                <p className="font-medium">
                  {t.nome} {t.cognome}
                </p>
                {t.telefono ? (
                  <a
                    href={`tel:${t.telefono.replace(/\s/g, "")}`}
                    className="text-sm text-oceano-600 underline"
                  >
                    {t.telefono}
                  </a>
                ) : (
                  <p className="text-sm text-ambra-600">Telefono non ancora inserito</p>
                )}
                <div className="mt-2 space-y-1">
                  <DatoRiservato etichetta="Passaporto" valore={t.passaporto?.numero} />
                  <p className="text-sm">
                    <span className="text-inchiostro/50">Scadenza:</span>{" "}
                    {t.passaporto?.scadenza ?? (
                      <span className="text-ambra-600">non inserita</span>
                    )}
                  </p>
                  <p className="text-sm">
                    <span className="text-inchiostro/50">ESTA:</span>{" "}
                    {t.esta?.stato === "ottenuto" ? "ottenuto" : "da richiedere"}
                  </p>
                  {t.passaporto?.fotoFile && (
                    <details className="text-sm">
                      <summary className="cursor-pointer text-oceano-600">
                        Mostra foto del passaporto
                      </summary>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/passaporti/${t.passaporto.fotoFile}`}
                        alt={`Passaporto di ${t.nome} ${t.cognome}`}
                        className="mt-2 max-w-full rounded-md"
                      />
                    </details>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="rounded-lg bg-white/70 p-3 text-sm">
            {trip.partecipanti.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        )}
      </Sezione>

      <Sezione id="h-voli" titolo="Voli" Icon={Plane}>
        <div className="rounded-lg bg-white/70 p-3 space-y-2">
          {privati?.voli && (
            <>
              <p className="text-sm">
                <span className="text-inchiostro/50">Compagnia:</span>{" "}
                {privati.voli.compagnia ?? "—"}
              </p>
              <DatoRiservato
                etichetta="Codice prenotazione"
                valore={privati.voli.codicePrenotazione}
              />
              {privati.voli.passeggeriSullaPrenotazione && (
                <p className="text-sm">
                  <span className="text-inchiostro/50">Passeggeri sulla prenotazione:</span>{" "}
                  {privati.voli.passeggeriSullaPrenotazione.join(", ")}
                </p>
              )}
              {privati.voli.note && (
                <p className="text-sm text-ambra-600">{privati.voli.note}</p>
              )}
            </>
          )}
          <ul className="mt-2 space-y-1 text-sm">
            {voliDelViaggio.map((v) => (
              <li key={v.id} className="flex flex-wrap gap-x-2">
                <span className="tabular-nums text-inchiostro/50">{dataBreve(v.data)}</span>
                <span className="tabular-nums font-medium">
                  {intervalloOrario(v.oraInizio, v.oraFine)}
                </span>
                <span>{v.titolo}</span>
              </li>
            ))}
          </ul>
        </div>
      </Sezione>

      <Sezione id="h-auto" titolo="Noleggio auto" Icon={Car}>
        <div className="rounded-lg bg-white/70 p-3 space-y-1 text-sm">
          <p>
            <span className="text-inchiostro/50">Società:</span>{" "}
            {privati?.noleggioAuto?.societa ?? (
              <span className="text-ambra-600">da prenotare</span>
            )}
          </p>
          {privati?.noleggioAuto?.telefono && (
            <a
              href={`tel:${privati.noleggioAuto.telefono.replace(/\s/g, "")}`}
              className="inline-flex items-center gap-2 rounded-md bg-giungla-500 px-3 py-2 font-medium text-white min-h-[44px]"
            >
              <PhoneCall size={16} aria-hidden />
              {privati.noleggioAuto.telefono}
            </a>
          )}
          <p>
            <span className="text-inchiostro/50">Ritiro:</span>{" "}
            {privati?.noleggioAuto?.ritiro?.luogo ?? "SJO"} —{" "}
            {privati?.noleggioAuto?.ritiro?.data ?? trip.dataInizio}
          </p>
          <p>
            <span className="text-inchiostro/50">Riconsegna:</span>{" "}
            {privati?.noleggioAuto?.riconsegna?.luogo ?? "SJO"} —{" "}
            {privati?.noleggioAuto?.riconsegna?.data ?? "2027-01-09"}{" "}
            {privati?.noleggioAuto?.riconsegna?.ora ?? ""}
          </p>
          <DatoRiservato
            etichetta="Numero contratto"
            valore={privati?.noleggioAuto?.numeroContratto}
          />
          <DatoRiservato
            etichetta="Polizza assicurazione auto"
            valore={privati?.noleggioAuto?.assicurazione?.numeroPolizza}
          />
          {privati?.noleggioAuto?.note && (
            <p className="text-inchiostro/60">{privati.noleggioAuto.note}</p>
          )}
        </div>
      </Sezione>

      <Sezione id="h-assicurazione" titolo="Assicurazione di viaggio" Icon={ShieldCheck}>
        <div className="rounded-lg bg-white/70 p-3 space-y-1 text-sm">
          <p>
            <span className="text-inchiostro/50">Compagnia:</span>{" "}
            {privati?.assicurazioneViaggio?.compagnia ?? (
              <span className="text-ambra-600">da stipulare</span>
            )}
          </p>
          <DatoRiservato
            etichetta="Numero polizza"
            valore={privati?.assicurazioneViaggio?.numeroPolizza}
          />
          {privati?.assicurazioneViaggio?.telefonoCentraleOperativa && (
            <a
              href={`tel:${privati.assicurazioneViaggio.telefonoCentraleOperativa.replace(/\s/g, "")}`}
              className="inline-flex items-center gap-2 rounded-md bg-giungla-500 px-3 py-2 font-medium text-white min-h-[44px]"
            >
              <PhoneCall size={16} aria-hidden />
              Centrale operativa
            </a>
          )}
          {privati?.assicurazioneViaggio?.note && (
            <p className="text-inchiostro/60">{privati.assicurazioneViaggio.note}</p>
          )}
        </div>
      </Sezione>

      <Sezione id="h-emergenze" titolo="Numeri utili in Costa Rica" Icon={PhoneCall}>
        <ContactList contatti={emergenze} />
      </Sezione>

      {/* Dall'itinerario, non dal file privato: presente anche in modalità ridotta (UC-03 A1). */}
      <Sezione id="h-contanti" titolo="Contanti per i pernottamenti" Icon={Banknote}>
        <div className="rounded-lg bg-white/70 p-3 text-sm">
          {contanti.totale === null ? (
            <p>Nessun pernottamento richiede contanti.</p>
          ) : (
            <>
              <p className="text-inchiostro/70">Totale contanti</p>
              <p className="text-2xl font-semibold tabular-nums">{contanti.totale}</p>
              {contanti.mancanti && <p className="font-medium text-ambra-600">{contanti.mancanti}</p>}
              {contanti.diCui.map((t) => (
                <p key={t}>{t}</p>
              ))}
              <ul className="mt-2 divide-y divide-sabbia-100 border-t border-sabbia-100">
                {contanti.righe.map((r) => (
                  <li key={r.data} className="py-2">
                    <p className="tabular-nums text-inchiostro/70">{dataScheda(r.data)}</p>
                    <p className="flex justify-between gap-2">
                      <span className="font-medium">{r.struttura}</span>
                      <span
                        className={`shrink-0 font-medium ${r.mancante ? "text-ambra-600" : "tabular-nums"}`}
                      >
                        {r.importo}
                      </span>
                    </p>
                    <p>{r.tipo}</p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </Sezione>
    </div>
  );
}
