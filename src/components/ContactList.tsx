import { Phone, ExternalLink } from "lucide-react";
import type { Contact } from "@/lib/types";

export default function ContactList({ contatti }: { contatti: Contact[] }) {
  if (contatti.length === 0) {
    return <p className="text-sm text-inchiostro/60">Nessun contatto registrato.</p>;
  }
  return (
    <ul className="space-y-2">
      {contatti.map((c) => (
        <li key={c.id} className="bg-white/70 rounded-lg p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-medium">{c.nome}</p>
              <p className="text-xs uppercase tracking-wide text-inchiostro/50">{c.ruolo}</p>
            </div>
            {c.telefono ? (
              <a
                href={`tel:${c.telefono.replace(/\s/g, "")}`}
                className="inline-flex items-center gap-2 rounded-md bg-giungla-500 px-3 py-2 text-sm font-medium text-white min-h-[44px]"
              >
                <Phone size={16} aria-hidden />
                {c.telefono}
              </a>
            ) : (
              <span className="text-xs text-ambra-600">Numero da recuperare</span>
            )}
          </div>
          {c.note && <p className="mt-2 text-sm text-inchiostro/60">{c.note}</p>}
          {c.url && (
            <a
              href={c.url}
              className="mt-1 inline-flex items-center gap-1 text-xs text-oceano-600 underline"
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={12} aria-hidden />
              Apri riferimento
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}
