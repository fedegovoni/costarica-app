import { CheckCircle2, CircleDashed, Lightbulb } from "lucide-react";
import type { StatoPrenotazione } from "@/lib/types";

const MAPPA = {
  confermato: { testo: "Confermato", conteggio: "confermate", Icon: CheckCircle2, classi: "bg-giungla-100 text-giungla-700" },
  da_prenotare: { testo: "Da prenotare", conteggio: "da prenotare", Icon: CircleDashed, classi: "bg-ambra-100 text-ambra-600" },
  proposta: { testo: "Proposta", conteggio: "da decidere", Icon: Lightbulb, classi: "bg-sabbia-100 text-oceano-600" },
} as const;

/**
 * Lo stato non è portato dal solo colore: icona + testo restano leggibili
 * in bianco e nero e in modalità contrasto forzato.
 */
export default function StatoBadge({
  stato,
  conteggio,
}: {
  stato: StatoPrenotazione;
  /** Con un conteggio il testo diventa "2 da prenotare", "1 da decidere" (UC-04). */
  conteggio?: number;
}) {
  if (stato === "non_richiesta") return null;
  const { Icon, classi, ...t } = MAPPA[stato];
  const testo = conteggio === undefined ? t.testo : `${conteggio} ${t.conteggio}`;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${classi}`}
    >
      <Icon size={13} aria-hidden />
      {testo}
    </span>
  );
}
