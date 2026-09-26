import { useSyncExternalStore } from "react";

/**
 * "Oggi" non può essere calcolato a build time: la pagina è statica e la data
 * resterebbe congelata. Si legge dal browser — che qui è la sorgente esterna —
 * sempre nel fuso del viaggio, senza setState dentro un effetto.
 * Lato server (e alla prima idratazione) vale null.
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

export function useOggi(fusoOrario: string): string | null {
  return useSyncExternalStore(sottoscrivi, () => dataDiOggi(fusoOrario), () => null);
}
