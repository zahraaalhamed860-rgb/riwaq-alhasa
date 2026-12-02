import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useUser } from "@/lib/auth";
import { buildingsQuery, imagesQuery, comparisonsQuery, asStrings } from "@/lib/data";
import { compareImages } from "@/lib/ai.functions";
import { Page, BuildingSelect, QueryState } from "@/components/riwaq/RecordViews";
import { CompareSlider } from "@/components/riwaq/CompareSlider";
import { SignInCta } from "@/components/riwaq/SignInCta";
import { Button } from "@/components/ui/button";
import { meta } from "@/lib/seo";
export const Route = createFileRoute("/compare")({
  validateSearch: (search: Record<string, unknown>): { building?: string } => ({
    building: typeof search["building"] === "string" ? search["building"] : "",
  }),
  head: () => ({ meta: meta("Comparison", "Compare heritage wall photographs over time.") }),
  component: Compare,
});
function Compare() {
  const { building } = Route.useSearch();
  return <Comparison key={building} initial={building ?? ""} />;
}
function Comparison({ initial }: { initial: string }) {
  const { t } = useI18n(),
    { user, ready } = useUser();
  const [id, setId] = useState(initial);
  const [beforeId, setBeforeId] = useState(""),
    [afterId, setAfterId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<"ai_failed" | "ai_unconfigured" | null>(null);
  const buildings = useQuery(buildingsQuery());
  const images = useQuery({ ...imagesQuery(id), enabled: !!id });
  const comparisons = useQuery({ ...comparisonsQuery(id), enabled: !!id });
  const run = useServerFn(compareImages);
  const qc = useQueryClient();
  const before = images.data?.find((image) => image.id === beforeId);
  const after = images.data?.find((image) => image.id === afterId);
  const valid = !!before && !!after && before.id !== after.id && before.taken_at < after.taken_at;
  async function compare() {
    if (!valid || busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await run({
        data: { beforeId, afterId, lang: document.documentElement.lang === "en" ? "en" : "ar" },
      });
      if (!response.ok) {
        setError(response.reason === "unconfigured" ? "ai_unconfigured" : "ai_failed");
        return;
      }
      await Promise.all(
        ["comparisons", "alerts"].map((key) => qc.invalidateQueries({ queryKey: [key] })),
      );
    } catch {
      setError("ai_failed");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Page title={t("cmp_title")}>
      <p className="text-muted-foreground">{t("cmp_tip")}</p>
      <QueryState
        pending={buildings.isPending}
        error={buildings.isError}
        retry={() => buildings.refetch()}
      />
      <BuildingSelect
        disabled={busy}
        buildings={buildings.data ?? []}
        value={id}
        onChange={(value) => {
          setId(value);
          setBeforeId("");
          setAfterId("");
          setError(null);
        }}
      />
      {id && (
        <>
          <QueryState
            pending={images.isPending}
            error={images.isError}
            retry={() => images.refetch()}
          />
          {images.data && images.data.length < 2 ? (
            <p>{t("need_two")}</p>
          ) : (
            images.data && (
              <div className="grid gap-4 md:grid-cols-2">
                {(["before", "after"] as const).map((side) => (
                  <label className="space-y-2" key={side}>
                    <span>{t(side)}</span>
                    <select
                      className="w-full rounded-xl border border-border bg-card p-3"
                      disabled={busy}
                      value={side === "before" ? beforeId : afterId}
                      onChange={(e) => {
                        (side === "before" ? setBeforeId : setAfterId)(e.target.value);
                        setError(null);
                      }}
                    >
                      <option value="">{t("choose_photo")}</option>
                      {images.data.map((image, index) => (
                        <option key={image.id} value={image.id}>
                          {image.taken_at} · {image.wall_label || index + 1}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
            )
          )}
          {beforeId && afterId && !valid && <p role="alert">{t("compare_order")}</p>}
          {before &&
            after &&
            (before.url && after.url ? (
              <CompareSlider
                before={before.url}
                after={after.url}
                beforeLabel={t("before")}
                afterLabel={t("after")}
              />
            ) : (
              <p>{t("image_unavailable")}</p>
            ))}
          {!ready ? (
            <p>{t("loading")}</p>
          ) : user ? (
            <Button disabled={!valid || busy} onClick={compare}>
              {busy ? t("analyzing") : t("run_compare")}
            </Button>
          ) : (
            <SignInCta />
          )}
          {error && <p role="alert">{t(error)}</p>}
          <h2 className="text-2xl font-semibold">{t("comparisons")}</h2>
          <QueryState
            pending={comparisons.isPending}
            error={comparisons.isError}
            retry={() => comparisons.refetch()}
          />
          {comparisons.data?.length === 0 && <p>{t("empty")}</p>}
          {comparisons.data?.map((record) => (
            <article
              key={record.id}
              className="space-y-3 rounded-xl border border-border bg-card p-5"
            >
              <time>{record.created_at.slice(0, 10)}</time>
              <p>{record.description}</p>
              <ul className="list-inside list-disc text-sm text-muted-foreground">
                {asStrings(record.changes).map((change, i) => (
                  <li key={i}>{change}</li>
                ))}
              </ul>
            </article>
          ))}
        </>
      )}
      <p className="text-sm text-muted-foreground">{t("disclaimer")}</p>
    </Page>
  );
}
