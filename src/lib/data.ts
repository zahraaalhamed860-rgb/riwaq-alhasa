import { readLocalBuildings, isLocalBuilding } from "./local-buildings";
import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type Building = Database["public"]["Tables"]["buildings"]["Row"];
export type Assessment = Database["public"]["Tables"]["assessments"]["Row"];
export type Comparison = Database["public"]["Tables"]["comparisons"]["Row"];
export type AlertRow = Database["public"]["Tables"]["alerts"]["Row"];
export type ImageRow = Database["public"]["Tables"]["building_images"]["Row"] & { url: string | null };
export type Severity = "low" | "moderate" | "high";

export const BUCKET = "heritage-images";

export async function signImages<T extends { storage_path: string }>(rows: T[]): Promise<(T & { url: string | null })[]> {
  if (rows.length === 0) return [];
  const { data } = await supabase.storage.from(BUCKET).createSignedUrls(rows.map((r) => r.storage_path), 60 * 60);
  const map = new Map((data ?? []).map((d) => [d.path, d.signedUrl]));
  return rows.map((r) => ({ ...r, url: map.get(r.storage_path) ?? null }));
}

export const buildingsQuery = () =>
  queryOptions({
    queryKey: ["buildings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("buildings").select("*").order("created_at");
      if (error) throw error;
      return [...data, ...readLocalBuildings()];
    },
  });

export const buildingQuery = (id: string) =>
  queryOptions({
    queryKey: ["building", id],
    queryFn: async () => {
      if (isLocalBuilding(id)) return readLocalBuildings().find(b => b.id === id) ?? null;
      const { data, error } = await supabase.from("buildings").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

export const imagesQuery = (buildingId: string) =>
  queryOptions({
    queryKey: ["images", buildingId],
    staleTime: 5 * 60 * 1000,
    refetchInterval: 50 * 60 * 1000,
    queryFn: async () => {
      if (isLocalBuilding(buildingId)) return [];
      const { data, error } = await supabase.from("building_images").select("*").eq("building_id", buildingId).order("taken_at");
      if (error) throw error;
      return signImages(data);
    },
  });

export const assessmentsQuery = (buildingId?: string) =>
  queryOptions({
    queryKey: ["assessments", buildingId ?? "all"],
    queryFn: async () => {
      if (buildingId && isLocalBuilding(buildingId)) return [];
      let q = supabase.from("assessments").select("*").order("created_at", { ascending: false }).limit(200);
      if (buildingId) q = q.eq("building_id", buildingId);
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
  });

export const comparisonsQuery = (buildingId?: string) =>
  queryOptions({
    queryKey: ["comparisons", buildingId ?? "all"],
    queryFn: async () => {
      if (buildingId && isLocalBuilding(buildingId)) return [];
      let q = supabase.from("comparisons").select("*").order("created_at", { ascending: false }).limit(200);
      if (buildingId) q = q.eq("building_id", buildingId);
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
  });

export const alertsQuery = () =>
  queryOptions({
    queryKey: ["alerts"],
    queryFn: async () => {
      const { data, error } = await supabase.from("alerts").select("*").order("created_at", { ascending: false }).limit(200);
      if (error) throw error;
      return data;
    },
  });

export function asStrings(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
}
