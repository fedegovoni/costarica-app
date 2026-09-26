"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, X } from "lucide-react";
import maplibregl, { type Map as MapLibreMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import SchedaGiorno from "@/components/SchedaGiorno";
import { dataScheda } from "@/lib/format";
import type { RiassuntoGiorno, SoggiorniTappa } from "@/lib/scheda";

export type Tappa = SoggiorniTappa & {
  id: string;
  nome: string;
  regione: string;
  lat: number;
  lng: number;
  numeroGiorno: number;
  dataGiorno: string;
  /** Scheda del giorno del marker (primo giorno in cui la tappa è toccata). */
  scheda: RiassuntoGiorno;
};

const STILE_OSM: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution: "© OpenStreetMap contributors",
    },
  },
  layers: [{ id: "osm", type: "raster", source: "osm" }],
};

const ID_CARD = "card-tappa";
const RITARDO_CHIUSURA_MS = 300;
const ALTEZZA_CARD_MAX = 416; // 26rem
const ALTEZZA_CARD_MIN = 160;
// Il marker selezionato è guidato da aria-expanded: stato ARIA e aspetto non possono divergere.
const PALLINO =
  "grid h-8 w-8 place-items-center rounded-full border-2 border-white bg-giungla-700 text-white text-xs font-bold shadow " +
  "group-aria-expanded:h-10 group-aria-expanded:w-10 group-aria-expanded:border-[3px] group-aria-expanded:border-oceano-500";

const QUERY_SM = "(min-width: 640px)";
function useSchermoSm(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(QUERY_SM);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(QUERY_SM).matches,
    () => false,
  );
}

function CardTappa({
  t,
  pannello,
  onChiudi,
}: {
  t: Tappa;
  pannello: boolean;
  onChiudi: () => void;
}) {
  const link = (data: string, numero: number, primo: boolean) => (
    <Link
      key={data}
      href={`/giorni/${data}`}
      className={`inline-flex min-h-[44px] items-center gap-1 rounded-md px-3 font-medium ${
        primo ? "bg-giungla-500 text-white" : "bg-white text-oceano-600 underline"
      }`}
    >
      Apri giorno {numero}
      <ChevronRight size={16} aria-hidden />
    </Link>
  );

  return (
    <div className="space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-semibold">{t.nome}</h2>
          <p className="text-xs text-inchiostro/70">{t.regione}</p>
        </div>
        {pannello && (
          <button
            type="button"
            onClick={onChiudi}
            aria-label="Chiudi scheda della tappa"
            className="-mr-2 -mt-2 grid h-11 w-11 shrink-0 place-items-center rounded-md"
          >
            <X size={20} aria-hidden />
          </button>
        )}
      </div>

      <div className="divide-y divide-sabbia-100 border-t border-sabbia-100">
        {t.soggiorni.map((s, i) => (
          <div key={s.arrivo} className="space-y-1 py-2 text-sm tabular-nums">
            <p>
              <span className="block sm:inline">Arrivo {dataScheda(s.arrivo)}</span>
              <span className="hidden sm:inline"> · </span>
              <span className="block sm:inline">Partenza {dataScheda(s.partenza)}</span>
            </p>
            {link(s.arrivo, s.numeroArrivo, i === 0)}
          </div>
        ))}
        {t.passaggi.length > 0 && (
          <div className="space-y-1 py-2 text-sm">
            <p className="tabular-nums">
              Di passaggio: {t.passaggi.map((p) => dataScheda(p.data)).join(", ")}
            </p>
            <div className="flex flex-wrap gap-2">
              {t.passaggi.map((p, i) => link(p.data, p.numero, i === 0))}
            </div>
          </div>
        )}
      </div>

      <div className="rounded-lg bg-sabbia-50">
        <SchedaGiorno r={t.scheda} variante="compatta" />
      </div>
    </div>
  );
}

export default function MapView({ tappe }: { tappe: Tappa[] }) {
  const contenitore = useRef<HTMLDivElement>(null);
  const mappa = useRef<MapLibreMap | null>(null);
  const marker = useRef(new Map<string, HTMLButtonElement>());
  const timerChiusura = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [tileFallite, setTileFallite] = useState(false);
  const [aperta, setAperta] = useState<string | null>(null);
  // A8: altezza massima della card, calcolata sullo spazio libero sopra o sotto
  // il marker. Spostare la mappa sarebbe peggio: il marker scivolerebbe via da
  // sotto il puntatore e la card si chiuderebbe da sola.
  const [altezzaCard, setAltezzaCard] = useState(ALTEZZA_CARD_MAX);
  // Nodo DOM del popup MapLibre (sm+) in cui React disegna la card via portal.
  const [nodoPopup] = useState(() =>
    typeof document === "undefined" ? null : document.createElement("div"),
  );
  const sm = useSchermoSm();
  const router = useRouter();
  const params = useSearchParams();
  const evidenziata = params.get("tappa");
  const tappaAperta = tappe.find((t) => t.id === aperta);

  const annullaChiusura = useCallback(() => clearTimeout(timerChiusura.current), []);
  const chiudiTraPoco = useCallback(() => {
    clearTimeout(timerChiusura.current);
    timerChiusura.current = setTimeout(() => setAperta(null), RITARDO_CHIUSURA_MS);
  }, []);

  useEffect(() => {
    if (!contenitore.current || mappa.current) return;
    const elementi = marker.current;

    const m = new maplibregl.Map({
      container: contenitore.current,
      style: STILE_OSM,
      // Inquadra tutte le tappe; margine in basso per non finire sotto l'attribuzione OSM.
      bounds: [
        [Math.min(...tappe.map((t) => t.lng)), Math.min(...tappe.map((t) => t.lat))],
        [Math.max(...tappe.map((t) => t.lng)), Math.max(...tappe.map((t) => t.lat))],
      ],
      fitBoundsOptions: { padding: { top: 40, bottom: 70, left: 30, right: 30 } },
      attributionControl: { compact: true },
    });
    mappa.current = m;
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    m.on("error", (e) => {
      if (String(e?.error?.message ?? "").includes("tile")) setTileFallite(true);
    });
    // Tocco sulla mappa fuori dalla card: si chiude (i clic sui marker non arrivano qui).
    m.on("click", () => setAperta(null));

    const apri = (t: Tappa) => {
      clearTimeout(timerChiusura.current);
      setAperta(t.id);
      const y = m.project([t.lng, t.lat]).y;
      const alto = m.getContainer().clientHeight;
      if (window.matchMedia(QUERY_SM).matches) {
        // Lo spazio utilizzabile è il più ampio fra sopra e sotto il marker:
        // MapLibre ancora il popup dal lato che ci sta.
        const spazio = Math.max(y, alto - y) - 40;
        setAltezzaCard(Math.max(ALTEZZA_CARD_MIN, Math.min(ALTEZZA_CARD_MAX, spazio)));
      } else {
        // Su mobile la card è un pannello in basso: il marker deve restare nella metà alta.
        if (y > alto * 0.4) m.panBy([0, y - alto * 0.25], { duration: 0 });
      }
    };

    for (const t of tappe) {
      // Area tattile 44×44 trasparente con il pallino visibile dentro (RB-7).
      const el = document.createElement("button");
      el.type = "button";
      el.setAttribute("aria-label", `Giorno ${t.numeroGiorno}, ${t.nome}: mostra la scheda della tappa`);
      el.setAttribute("aria-expanded", "false");
      // Area circolare, non quadrata: con l'area quadrata l'angolo di un marker
      // copriva il centro di quello vicino (Monteverde su La Fortuna, Bajos del
      // Toro su SJO). Il raggio 22px lascia scoperto il centro dei vicini.
      el.className = "group grid h-11 w-11 cursor-pointer place-items-center rounded-full";
      const pallino = document.createElement("span");
      pallino.className = PALLINO;
      pallino.textContent = String(t.numeroGiorno);
      el.appendChild(pallino);
      elementi.set(t.id, el);

      new maplibregl.Marker({ element: el }).setLngLat([t.lng, t.lat]).addTo(m);

      // Il tipo di input si decide dall'evento, non da una media query.
      let ultimoPuntatore = "mouse";
      el.addEventListener("pointerdown", (ev) => {
        ultimoPuntatore = ev.pointerType;
      });
      el.addEventListener("pointerenter", (ev) => {
        if (ev.pointerType === "mouse") apri(t);
      });
      el.addEventListener("pointerleave", (ev) => {
        if (ev.pointerType === "mouse") chiudiTraPoco();
      });
      el.addEventListener("focus", () => apri(t));
      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        // detail === 0: attivato da tastiera (Invio/Spazio) → come il clic del mouse.
        if (ev.detail !== 0 && ultimoPuntatore !== "mouse") apri(t);
        else router.push(`/giorni/${t.dataGiorno}`);
      });
    }

    // Traccia dell'itinerario in ordine di visita.
    m.on("load", () => {
      m.addSource("percorso", {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: { type: "LineString", coordinates: tappe.map((t) => [t.lng, t.lat]) },
        },
      });
      m.addLayer({
        id: "percorso",
        type: "line",
        source: "percorso",
        paint: { "line-color": "#1d6f8b", "line-width": 2, "line-dasharray": [2, 2] },
      });
    });

    return () => {
      clearTimeout(timerChiusura.current);
      elementi.clear();
      m.remove();
      mappa.current = null;
    };
  }, [tappe, router, chiudiTraPoco]);

  // Stato del marker selezionato (ARIA, e di riflesso dimensione e bordo).
  useEffect(() => {
    for (const [id, el] of marker.current) {
      const sel = id === aperta;
      el.setAttribute("aria-expanded", String(sel));
      if (sel) el.setAttribute("aria-controls", ID_CARD);
      else el.removeAttribute("aria-controls");
    }
  }, [aperta]);

  // Esc chiude; il focus resta sul marker.
  useEffect(() => {
    if (!aperta) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      marker.current.get(aperta)?.focus({ preventScroll: true });
      setAperta(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [aperta]);

  // Da sm in su la card vive in un popup MapLibre ancorato al marker.
  useEffect(() => {
    const m = mappa.current;
    if (!m || !tappaAperta || !sm || !nodoPopup) return;
    const popup = new maplibregl.Popup({
      offset: 24,
      closeButton: false,
      closeOnClick: false,
      focusAfterOpen: false,
      maxWidth: "none",
      className: "popup-tappa",
    })
      .setDOMContent(nodoPopup)
      .setLngLat([tappaAperta.lng, tappaAperta.lat])
      .addTo(m);
    return () => {
      popup.remove();
    };
  }, [tappaAperta, sm, nodoPopup]);

  useEffect(() => {
    if (!mappa.current || !evidenziata) return;
    const t = tappe.find((x) => x.id === evidenziata);
    if (t) mappa.current.flyTo({ center: [t.lng, t.lat], zoom: 10 });
  }, [evidenziata, tappe]);

  const card = (pannello: boolean) =>
    tappaAperta && (
      <div
        id={ID_CARD}
        role="region"
        aria-label={`Tappa ${tappaAperta.nome}`}
        onPointerEnter={(e) => e.pointerType === "mouse" && annullaChiusura()}
        onPointerLeave={(e) => e.pointerType === "mouse" && chiudiTraPoco()}
        className={`overflow-y-auto overscroll-contain rounded-lg bg-white p-3 text-inchiostro shadow ${
          pannello
            ? "absolute inset-x-2 bottom-2 z-10 max-h-[70%]"
            : "w-[min(20rem,calc(100vw-2rem))]"
        }`}
        style={pannello ? undefined : { maxHeight: altezzaCard }}
      >
        <CardTappa t={tappaAperta} pannello={pannello} onChiudi={() => setAperta(null)} />
      </div>
    );

  return (
    <div>
      <div className="relative">
        <div
          ref={contenitore}
          role="application"
          aria-label="Mappa dell'itinerario"
          className="h-[55dvh] sm:h-[65dvh] w-full rounded-xl overflow-hidden bg-sabbia-100"
        />
        {!sm && card(true)}
      </div>
      {sm && nodoPopup && tappaAperta && createPortal(card(false), nodoPopup)}
      {tileFallite && (
        <p className="mt-2 rounded-md bg-ambra-100 px-3 py-2 text-sm text-ambra-600">
          Mappa non disponibile senza connessione: l&apos;elenco dei giorni qui sotto funziona lo
          stesso.
        </p>
      )}
    </div>
  );
}
