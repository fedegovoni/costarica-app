"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import maplibregl, { type Map as MapLibreMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

export type Tappa = {
  id: string;
  nome: string;
  regione: string;
  lat: number;
  lng: number;
  numeroGiorno: number;
  dataGiorno: string;
  titoloGiorno: string;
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

export default function MapView({ tappe }: { tappe: Tappa[] }) {
  const contenitore = useRef<HTMLDivElement>(null);
  const mappa = useRef<MapLibreMap | null>(null);
  const [tileFallite, setTileFallite] = useState(false);
  const router = useRouter();
  const params = useSearchParams();
  const evidenziata = params.get("tappa");

  useEffect(() => {
    if (!contenitore.current || mappa.current) return;

    const m = new maplibregl.Map({
      container: contenitore.current,
      style: STILE_OSM,
      center: [-84.1, 9.9],
      zoom: 6.4,
      attributionControl: { compact: true },
    });
    mappa.current = m;
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    m.on("error", (e) => {
      if (String(e?.error?.message ?? "").includes("tile")) setTileFallite(true);
    });

    for (const t of tappe) {
      const el = document.createElement("button");
      el.type = "button";
      el.setAttribute("aria-label", `Giorno ${t.numeroGiorno}: ${t.nome}`);
      el.className =
        "grid place-items-center h-8 w-8 rounded-full border-2 border-white bg-[#1c4d31] text-white text-xs font-bold shadow cursor-pointer";
      el.textContent = String(t.numeroGiorno);

      const popup = new maplibregl.Popup({ offset: 18, closeButton: false }).setHTML(
        `<div style="font-family:system-ui;font-size:13px;line-height:1.35">
           <strong>${t.nome}</strong><br>
           <span style="opacity:.7">Giorno ${t.numeroGiorno} — ${t.titoloGiorno}</span>
         </div>`,
      );

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([t.lng, t.lat])
        .setPopup(popup)
        .addTo(m);

      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        router.push(`/giorni/${t.dataGiorno}`);
      });
      el.addEventListener("mouseenter", () => marker.togglePopup());
      el.addEventListener("mouseleave", () => marker.togglePopup());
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
      m.remove();
      mappa.current = null;
    };
  }, [tappe, router]);

  useEffect(() => {
    if (!mappa.current || !evidenziata) return;
    const t = tappe.find((x) => x.id === evidenziata);
    if (t) mappa.current.flyTo({ center: [t.lng, t.lat], zoom: 10 });
  }, [evidenziata, tappe]);

  return (
    <div className="relative">
      <div
        ref={contenitore}
        role="application"
        aria-label="Mappa dell'itinerario"
        className="h-[55dvh] sm:h-[65dvh] w-full rounded-xl overflow-hidden bg-sabbia-100"
      />
      {tileFallite && (
        <p className="mt-2 rounded-md bg-ambra-100 px-3 py-2 text-sm text-ambra-600">
          Mappa non disponibile senza connessione: l&apos;elenco delle tappe qui sotto funziona lo stesso.
        </p>
      )}
    </div>
  );
}
