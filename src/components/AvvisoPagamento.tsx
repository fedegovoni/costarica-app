import { Banknote, CalendarClock, CreditCard } from "lucide-react";
import type { Pagamento } from "@/lib/types";
import {
  richiedeContanti,
  testoAvviso,
  testoChip,
  testoChipPromemoria,
  testoPromemoria,
} from "@/lib/pagamento";

/**
 * Avviso di pagamento del pernottamento (design/avvisi-pagamento.md §1).
 * `blocco` nel dettaglio (con nota), `chip` nella scheda (solo contanti/deposito).
 * Contenuto statico: niente role="alert".
 */
export default function AvvisoPagamento({
  pagamento: p,
  struttura,
  momento,
  forma,
}: {
  pagamento: Pagamento;
  /** Serve solo al promemoria in forma blocco. */
  struttura?: string;
  momento: "stanotte" | "domani";
  forma: "blocco" | "chip";
}) {
  if (forma === "chip") {
    if (!richiedeContanti(p)) return null;
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-ambra-100 px-2 py-0.5 text-xs font-semibold text-ambra-600 forced-colors:border forced-colors:border-[CanvasText]">
        <Banknote size={13} aria-hidden className="shrink-0" />
        {momento === "domani" ? testoChipPromemoria(p) : testoChip(p)}
      </span>
    );
  }

  const carta = p.tipo === "solo_carta";
  const Icon = carta ? CreditCard : momento === "domani" ? CalendarClock : Banknote;
  return (
    <div
      className={`flex gap-2 rounded-md px-3 py-2 text-sm forced-colors:border forced-colors:border-[CanvasText] ${
        carta ? "bg-sabbia-100 text-inchiostro" : "bg-ambra-100 text-ambra-600"
      }`}
    >
      <Icon size={18} aria-hidden className="mt-0.5 shrink-0" />
      <div>
        <p className={carta ? "font-medium" : "font-semibold"}>
          {momento === "domani" ? testoPromemoria(p, struttura ?? "") : testoAvviso(p)}
        </p>
        {p.nota && <p>{p.nota}</p>}
      </div>
    </div>
  );
}
