import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { runVisionJson, imageToDataUrl, VISION_MODEL } from "./ai.server";

const BUCKET = "heritage-images";
const sev = z.enum(["low", "moderate", "high"]);
const strArr = z.array(z.string()).catch([]);

const assessmentSchema = z.object({
  severity: sev,
  summary: z.string(),
  observations: strArr,
  possible_causes: strArr,
  recommendations: strArr,
  limitations: z.string().catch(""),
});

const comparisonSchema = z.object({
  trend: z.enum(["increased", "decreased", "similar", "inconclusive"]),
  description: z.string(),
  changes: strArr,
});

const langName = (l: "ar" | "en") => (l === "ar" ? "Modern Standard Arabic" : "English");

export const analyzeImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({ imageId: z.string().uuid(), lang: z.enum(["ar", "en"]), humidity: z.number().nullable(), temperature: z.number().nullable() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: img, error } = await supabase.from("building_images").select("*").eq("id", data.imageId).maybeSingle();
    if (error || !img) return { ok: false as const, reason: "failed" as const };
    const { data: file } = await supabase.storage.from(BUCKET).download(img.storage_path);
    if (!file) return { ok: false as const, reason: "failed" as const };

    const system = `You are a cautious heritage-conservation visual assistant for traditional earthen and gypsum buildings in Al-Ahsa, Saudi Arabia.
Describe ONLY what is visible in the photo. Look for: surface cracking, salt deposits / efflorescence, discoloration and moisture staining, plaster peeling or flaking, surface erosion and material loss.
Separate observed signs from POSSIBLE causes. Never claim to confirm salt crystallization, internal moisture or structural safety from a photo. Never recommend irreversible restoration treatments; recommend conservative steps (documentation, scheduled inspection, checking drainage, consulting qualified conservators).
If the image is not a building surface, say so in summary, use severity "low" and explain in limitations.
Write all text in ${langName(data.lang)}.
Return JSON only: {"severity":"low|moderate|high","summary":string,"observations":string[],"possible_causes":string[],"recommendations":string[],"limitations":string}`;
    const wx = data.humidity != null ? `Current site humidity ${data.humidity}%, temperature ${data.temperature ?? "?"}°C (context only, not proof of cause).` : "No weather context available.";
    const res = await runVisionJson(system, [
      { type: "text", text: `Wall: ${img.wall_label ?? "unspecified"}. ${wx}` },
      { type: "image_url", image_url: { url: await imageToDataUrl(file) } },
    ]);
    if (!res.ok) return res;
    const parsed = assessmentSchema.safeParse(res.json);
    if (!parsed.success) return { ok: false as const, reason: "failed" as const };
    const a = parsed.data;

    const { data: row, error: insErr } = await supabase
      .from("assessments")
      .insert({
        building_id: img.building_id, image_id: img.id, severity: a.severity, summary: a.summary,
        observations: a.observations, possible_causes: a.possible_causes, recommendations: a.recommendations,
        limitations: a.limitations, language: data.lang, model: VISION_MODEL,
        humidity: data.humidity, temperature: data.temperature, created_by: userId,
      })
      .select()
      .single();
    if (insErr || !row) return { ok: false as const, reason: "failed" as const };
    await supabase.from("buildings").update({ status: a.severity, updated_at: new Date().toISOString() }).eq("id", img.building_id);
    if (data.humidity != null) {
      await supabase.from("weather_snapshots").insert({ building_id: img.building_id, humidity: data.humidity, temperature: data.temperature, created_by: userId });
    }
    if (a.severity !== "low") {
      await supabase.from("alerts").insert({ building_id: img.building_id, kind: "assessment", severity: a.severity, message: a.summary, source_id: row.id, created_by: userId });
    }
    return { ok: true as const, assessment: row };
  });

export const compareImages = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ beforeId: z.string().uuid(), afterId: z.string().uuid(), lang: z.enum(["ar", "en"]) }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: imgs } = await supabase.from("building_images").select("*").in("id", [data.beforeId, data.afterId]);
    const before = imgs?.find((i) => i.id === data.beforeId);
    const after = imgs?.find((i) => i.id === data.afterId);
    if (!before || !after || before.id === after.id || before.building_id !== after.building_id || before.taken_at >= after.taken_at) return { ok: false as const, reason: "failed" as const };
    const [b, a] = await Promise.all([supabase.storage.from(BUCKET).download(before.storage_path), supabase.storage.from(BUCKET).download(after.storage_path)]);
    if (!b.data || !a.data) return { ok: false as const, reason: "failed" as const };

    const system = `You compare two photos of the same heritage wall in Al-Ahsa taken on different dates (first = earlier, second = later).
Describe only VISIBLE changes in cracking, salt deposits, staining/discoloration, peeling and erosion. If angle, framing or lighting differ too much to judge, use trend "inconclusive". Do not diagnose causes or structural safety.
Write in ${langName(data.lang)}. Return JSON only: {"trend":"increased|decreased|similar|inconclusive","description":string,"changes":string[]}`;
    const res = await runVisionJson(system, [
      { type: "text", text: `Earlier photo (${before.taken_at}):` },
      { type: "image_url", image_url: { url: await imageToDataUrl(b.data) } },
      { type: "text", text: `Later photo (${after.taken_at}):` },
      { type: "image_url", image_url: { url: await imageToDataUrl(a.data) } },
    ]);
    if (!res.ok) return res;
    const parsed = comparisonSchema.safeParse(res.json);
    if (!parsed.success) return { ok: false as const, reason: "failed" as const };
    const c = parsed.data;
    const { data: row, error } = await supabase
      .from("comparisons")
      .insert({ building_id: before.building_id, before_image_id: before.id, after_image_id: after.id, trend: c.trend, description: c.description, changes: c.changes, language: data.lang, model: VISION_MODEL, created_by: userId })
      .select()
      .single();
    if (error || !row) return { ok: false as const, reason: "failed" as const };
    if (c.trend === "increased") {
      await supabase.from("alerts").insert({ building_id: before.building_id, kind: "comparison", severity: "moderate", message: c.description, source_id: row.id, created_by: userId });
    }
    return { ok: true as const, comparison: row };
  });
