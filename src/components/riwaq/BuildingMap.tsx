import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Tooltip, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Building } from "@/lib/data";

const colors: Record<string, string> = { unknown: "#8a8478", low: "#365C45", moderate: "#C9932E", high: "#A64A2E" };

function icon(status: string) {
  const c = colors[status] ?? colors["unknown"];
  return L.divIcon({
    className: "",
    html: `<div style="width:26px;height:26px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${c};border:3px solid #FAF7F2;box-shadow:0 4px 10px rgba(0,0,0,.3)"></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 26],
  });
}

function Picker({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
  return null;
}

function FitBuildings({ buildings }: { buildings: Building[] }) {
  const map = useMap();
  const coordinates = JSON.stringify(buildings.map(b => [b.lat, b.lng]));
  useEffect(() => {
    const points = JSON.parse(coordinates) as [number, number][];
    if (points.length) map.fitBounds(L.latLngBounds(points), { padding: [36, 36], maxZoom: 14, animate: false });
    else map.setView([25.42, 49.62], 11);
  }, [map, coordinates]);
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}
export default function BuildingMap({
  buildings, lang, onOpen, onPick, picked, className, openLabel, autoFit = false,
}: {
  buildings: Building[]; lang: "ar" | "en"; onOpen: (id: string) => void;
  onPick?: (lat: number, lng: number) => void; picked?: { lat: number; lng: number } | null; className?: string; openLabel: string; autoFit?: boolean;
}) {
  return (
    <MapContainer center={[25.42, 49.62]} zoom={11} scrollWheelZoom className={className ?? "h-[520px] w-full"}>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {autoFit && <FitBuildings buildings={buildings} />}
      {buildings.map((b) => (
        <Marker key={b.id} position={[b.lat, b.lng]} icon={icon(b.status)} title={lang === "ar" ? b.name_ar : b.name_en}>
          <Tooltip direction="top" offset={[0, -24]}>{lang === "ar" ? b.name_ar : b.name_en}</Tooltip>
          <Popup>
            <div style={{ minWidth: 160 }}>
              <strong>{lang === "ar" ? b.name_ar : b.name_en}</strong>
              <div style={{ fontSize: 12, opacity: 0.7 }}>{lang === "ar" ? b.name_en : b.name_ar}</div>
              <button style={{ marginTop: 6, color: "#365C45", fontWeight: 600 }} onClick={() => onOpen(b.id)}>{openLabel} →</button>
            </div>
          </Popup>
        </Marker>
      ))}
      {onPick && <Picker onPick={onPick} />}
      {picked && <Marker position={[picked.lat, picked.lng]} icon={icon("moderate")} />}
    </MapContainer>
  );
}
