"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";

export type MapVolcano = {
  id: string;
  name: string;
  status: string;
  level: number;
  lat: number;
  lng: number;
};

type Props = {
  volcanoes: MapVolcano[];
  user: { lat: number; lng: number; accuracy?: number };
  selectedId?: string;
  onPick: (id: string) => void;
  onReady: (map: L.Map | null) => void;
};

const volcanoIcon = (level: number, selected: boolean) =>
  L.divIcon({
    className: "vm-wrap",
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    html: `<span class="vm vm-l${level}${selected ? " vm-sel" : ""}">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 19 7-12 3 5 2-3 6 10Z"/></svg>
    </span>`,
  });

const userIcon = L.divIcon({
  className: "vm-wrap",
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  html: `<span class="um"></span>`,
});

export default function LeafletMap({ volcanoes, user, selectedId, onPick, onReady }: Props) {
  const elRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const lastFitRef = useRef<string | undefined>(undefined);
  const pickRef = useRef(onPick);

  useEffect(() => {
    pickRef.current = onPick;
  }, [onPick]);

  useEffect(() => {
    if (!elRef.current) return;
    const map = L.map(elRef.current, {
      zoomControl: false,
      minZoom: 3,
      maxZoom: 18,
      zoomSnap: 0.5,
      attributionControl: false,
    }).setView([user.lat, user.lng], 8);
    L.control.attribution({ prefix: false, position: "bottomleft" }).addTo(map);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    onReady(map);
    const t = window.setTimeout(() => map.invalidateSize(), 50);
    return () => {
      window.clearTimeout(t);
      onReady(null);
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
      lastFitRef.current = undefined;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;
    layer.clearLayers();
    const selected = volcanoes.find((v) => v.id === selectedId);

    if (selected) {
      L.polyline(
        [
          [user.lat, user.lng],
          [selected.lat, selected.lng],
        ],
        { color: "#8c1f1f", weight: 2, dashArray: "6 8", opacity: 0.7, interactive: false },
      ).addTo(layer);
    }
    if (user.accuracy && user.accuracy < 5000) {
      L.circle([user.lat, user.lng], {
        radius: user.accuracy,
        color: "#2f6fed",
        weight: 1,
        fillColor: "#2f6fed",
        fillOpacity: 0.1,
        interactive: false,
      }).addTo(layer);
    }
    L.marker([user.lat, user.lng], { icon: userIcon, title: "Lokasimu", zIndexOffset: 500 }).addTo(layer);

    volcanoes.forEach((v) => {
      const isSel = v.id === selectedId;
      L.marker([v.lat, v.lng], {
        icon: volcanoIcon(v.level, isSel),
        title: `${v.name}, status ${v.status}`,
        zIndexOffset: isSel ? 1000 : 0,
        alt: v.name,
      })
        .on("click", () => pickRef.current(v.id))
        .addTo(layer);
    });

    const key = `${selectedId}|${user.lat}|${user.lng}`;
    if (selected && lastFitRef.current !== key) {
      lastFitRef.current = key;
      map.fitBounds(
        [
          [user.lat, user.lng],
          [selected.lat, selected.lng],
        ],
        { paddingTopLeft: [70, 120], paddingBottomRight: [70, 70], maxZoom: 11, animate: true },
      );
    }
  }, [volcanoes, selectedId, user.lat, user.lng, user.accuracy]);

  return <div ref={elRef} className="absolute inset-0 z-0" role="application" aria-label="Peta gunung api" />;
}
