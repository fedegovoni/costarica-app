"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

/**
 * Un dato personale non si mostra mai di default: serve un gesto esplicito.
 * Così una schermata aperta al banco del noleggio non espone tutto il gruppo.
 */
export default function DatoRiservato({
  etichetta,
  valore,
}: {
  etichetta: string;
  valore?: string | null;
}) {
  const [visibile, setVisibile] = useState(false);

  if (!valore) {
    return (
      <p className="text-sm">
        <span className="text-inchiostro/50">{etichetta}:</span>{" "}
        <span className="text-ambra-600">non ancora inserito</span>
      </p>
    );
  }

  return (
    <p className="flex flex-wrap items-center gap-2 text-sm">
      <span className="text-inchiostro/50">{etichetta}:</span>
      {visibile ? (
        <code className="select-all">{valore}</code>
      ) : (
        <span aria-hidden className="tracking-widest">
          ••••••••
        </span>
      )}
      <button
        type="button"
        onClick={() => setVisibile((v) => !v)}
        className="inline-flex items-center gap-1 rounded-md bg-sabbia-100 px-2 py-1 text-xs min-h-[32px]"
        aria-label={visibile ? `Nascondi ${etichetta}` : `Mostra ${etichetta}`}
      >
        {visibile ? <EyeOff size={14} aria-hidden /> : <Eye size={14} aria-hidden />}
        {visibile ? "Nascondi" : "Mostra"}
      </button>
    </p>
  );
}
