import type { Building } from "./data";

const KEY = "riwaq-local-buildings";
export const isLocalBuilding = (id: string) => id.startsWith("local-");

export function readLocalBuildings(): Building[] {
  if (typeof window === "undefined") return [];
  try {
    const rows: unknown = JSON.parse(window.localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(rows)) return [];
    return rows.filter((b): b is Building => !!b && typeof b.id === "string" && isLocalBuilding(b.id)
      && typeof b.name_ar === "string" && typeof b.name_en === "string"
      && typeof b.area === "string" && typeof b.status === "string"
      && Number.isFinite(b.lat) && Math.abs(b.lat) <= 90 && Number.isFinite(b.lng) && Math.abs(b.lng) <= 180);
  } catch { return []; }
}

type NewBuilding = Pick<Building, "name_ar" | "name_en" | "area" | "history_ar" | "history_en" | "materials_ar" | "materials_en" | "lat" | "lng">;
export function addLocalBuilding(input: NewBuilding): Building {
  if (!input.name_ar.trim() || !input.name_en.trim() || !Number.isFinite(input.lat) || Math.abs(input.lat) > 90 || !Number.isFinite(input.lng) || Math.abs(input.lng) > 180) {
    throw new Error("Invalid building details");
  }
  const now = new Date().toISOString();
  const building: Building = {
    ...input, name_ar: input.name_ar.trim(), name_en: input.name_en.trim(),
    id: "local-" + crypto.randomUUID(), status: "unknown", created_by: null,
    cover_image_url: null, created_at: now, updated_at: now,
  };
  // Do not report success if storage is blocked or full.
  window.localStorage.setItem(KEY, JSON.stringify([...readLocalBuildings(), building]));
  return building;
}
