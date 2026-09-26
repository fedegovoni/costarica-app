const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
const MESI = [
  "gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno",
  "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre",
];

/** Una data ISO "2026-12-26" letta come data civile, senza sorprese di fuso. */
function parts(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m, d, dow: new Date(Date.UTC(y, m - 1, d)).getUTCDay() };
}

/** "sab 26 dicembre" */
export function dataBreve(iso: string): string {
  const { d, m, dow } = parts(iso);
  return `${GIORNI[dow].slice(0, 3)} ${d} ${MESI[m - 1]}`;
}

/** "sabato 26 dicembre 2026" */
export function dataEstesa(iso: string): string {
  const { y, m, d, dow } = parts(iso);
  return `${GIORNI[dow]} ${d} ${MESI[m - 1]} ${y}`;
}

/** "26/12" */
export function dataCompatta(iso: string): string {
  const { m, d } = parts(iso);
  return `${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}`;
}

export function intervalloOrario(inizio?: string | null, fine?: string | null): string {
  if (inizio && fine) return `${inizio} – ${fine}`;
  if (inizio) return `${inizio}`;
  if (fine) return `entro ${fine}`;
  return "orario da definire";
}

function numerica(iso: string): string {
  const { y, m, d } = parts(iso);
  return `${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}/${y}`;
}

/** "sab 26/12/2026" — formato della scheda del giorno (UC-04 RB-1): l'anno serve, si scavalca il capodanno. */
export function dataScheda(iso: string): string {
  return `${GIORNI[parts(iso).dow].slice(0, 3)} ${numerica(iso)}`;
}

/** "sabato 26/12/2026" — per i nomi accessibili (lettura vocale). */
export function dataSchedaEstesa(iso: string): string {
  return `${GIORNI[parts(iso).dow]} ${numerica(iso)}`;
}
