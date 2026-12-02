import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useI18n } from "@/lib/i18n";
import { useUser } from "@/lib/auth";
import { buildingsQuery, BUCKET, type Assessment } from "@/lib/data";
import { analyzeImage } from "@/lib/ai.functions";
import { fetchWeather } from "@/lib/weather";
import { supabase } from "@/integrations/supabase/client";
import { AssessmentView, BuildingSelect, Page, QueryState } from "@/components/riwaq/RecordViews";
import { SignInCta } from "@/components/riwaq/SignInCta";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { meta } from "@/lib/seo";

export const Route = createFileRoute("/analyze")({
  validateSearch: (search: Record<string, unknown>): { building?: string } => ({
    building: typeof search["building"] === "string" ? search["building"] : "",
  }),
  head: () => ({
    meta: meta("AI Analysis", "Document and assess visible signs in a heritage wall photo."),
  }),
  component: Analyze,
});
function Analyze() {
  const { t, lang } = useI18n();
  const { user, ready } = useUser();
  const buildings = useQuery(buildingsQuery());
  const initial = Route.useSearch().building ?? "";
  const [buildingId, setBuildingId] = useState(initial);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [wall, setWall] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [busy, setBusy] = useState(false);
  const [errorKey, setErrorKey] = useState<
    "ai_unconfigured" | "ai_failed" | "upload_failed" | "invalid_photo" | null
  >(null);
  const [result, setResult] = useState<Assessment | null>(null);
  const uploaded = useRef<{ path: string; id: string | null } | null>(null);
  const run = useServerFn(analyzeImage);
  const qc = useQueryClient();
  useEffect(() => {
    setBuildingId(initial);
    uploaded.current = null;
    setResult(null);
  }, [initial]);
  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  function changed() {
    uploaded.current = null;
    setResult(null);
    setErrorKey(null);
  }
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const building = buildings.data?.find((b) => b.id === buildingId);
    if (!user || !building || !file || busy) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 10 * 1024 * 1024 ||
      file.size === 0
    ) {
      setErrorKey("invalid_photo");
      return;
    }
    setBusy(true);
    setResult(null);
    setErrorKey(null);
    let phase: "upload" | "analysis" = "upload";
    try {
      if (!uploaded.current) {
        const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
        const path = user.id + "/" + crypto.randomUUID() + "." + ext;
        const { error } = await supabase.storage
          .from(BUCKET)
          .upload(path, file, { contentType: file.type, upsert: false });
        if (error) throw error;
        uploaded.current = { path, id: null };
      }
      if (!uploaded.current.id) {
        const { data, error } = await supabase
          .from("building_images")
          .insert({
            building_id: building.id,
            storage_path: uploaded.current.path,
            wall_label: wall.trim() || null,
            taken_at: date,
            uploaded_by: user.id,
          })
          .select()
          .single();
        if (error) throw error;
        uploaded.current.id = data.id;
        await qc.invalidateQueries({ queryKey: ["images", building.id] });
      }
      phase = "analysis";
      const weather = await fetchWeather(building.lat, building.lng).catch(() => null);
      const response = await run({
        data: {
          imageId: uploaded.current.id,
          lang,
          humidity: weather?.current.humidity ?? null,
          temperature: weather?.current.temperature ?? null,
        },
      });
      if (!response.ok) {
        setErrorKey(response.reason === "unconfigured" ? "ai_unconfigured" : "ai_failed");
        return;
      }
      setResult(response.assessment);
      await Promise.all(
        ["assessments", "buildings", "building", "alerts", "my-assessments"].map((key) =>
          qc.invalidateQueries({ queryKey: [key] }),
        ),
      );
    } catch {
      setErrorKey(phase === "upload" ? "upload_failed" : "ai_failed");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Page title={t("upload_title")}>
      {!ready ? (
        <p>{t("loading")}</p>
      ) : !user ? (
        <SignInCta />
      ) : (
        <form
          onSubmit={submit}
          className="max-w-2xl space-y-4 rounded-2xl border border-border bg-card p-6"
        >
          <QueryState
            pending={buildings.isPending}
            error={buildings.isError}
            retry={() => buildings.refetch()}
          />
          <fieldset disabled={busy} className="space-y-4">
            <BuildingSelect
              buildings={buildings.data ?? []}
              value={buildingId}
              onChange={(id) => {
                setBuildingId(id);
                changed();
              }}
            />
            <div className="space-y-2">
              <Label htmlFor="wall">{t("wall_label")}</Label>
              <Input
                id="wall"
                value={wall}
                onChange={(e) => {
                  setWall(e.target.value);
                  changed();
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="taken">{t("taken_at")}</Label>
              <Input
                id="taken"
                type="date"
                required
                max={new Date().toISOString().slice(0, 10)}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  changed();
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="photo">{t("choose_photo")}</Label>
              <Input
                id="photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                required
                onChange={(e) => {
                  setFile(e.target.files?.[0] ?? null);
                  changed();
                }}
              />
              <p className="text-xs text-muted-foreground">{t("photo_limits")}</p>
            </div>
            {preview && (
              <img
                src={preview}
                alt={t("choose_photo")}
                className="max-h-80 rounded-xl object-contain"
              />
            )}
            <Button type="submit" disabled={!file || !buildingId || !!result}>
              {busy ? t("analyzing") : t("run_analysis")}
            </Button>
          </fieldset>
          {errorKey && <p role="alert">{t(errorKey)}</p>}
          {uploaded.current?.id && !result && (
            <p className="text-sm text-muted-foreground">{t("photo_saved")}</p>
          )}
        </form>
      )}
      {result && <AssessmentView assessment={result} />}
      <p className="text-sm text-muted-foreground">{t("disclaimer")}</p>
    </Page>
  );
}
