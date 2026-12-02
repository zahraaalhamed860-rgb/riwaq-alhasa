import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { alertsQuery, buildingsQuery, type Building } from "@/lib/data";
import { weatherQuery } from "@/lib/weather";
import { forecastAdvisories } from "@/lib/weather-rules";
import { useI18n, pick } from "@/lib/i18n";
import { useUser } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { Page, QueryState } from "@/components/riwaq/RecordViews";
import { SeverityBadge } from "@/components/riwaq/SeverityBadge";
import { Button } from "@/components/ui/button";
import { meta } from "@/lib/seo";
export const Route = createFileRoute("/alerts")({
  head: () => ({
    meta: meta("Alerts", "Inspection priorities from saved records and weather forecasts."),
  }),
  component: Alerts,
});
function Forecast({ building }: { building: Building }) {
  const { t, lang } = useI18n();
  const weather = useQuery(weatherQuery(building.lat, building.lng));
  const advisories = forecastAdvisories(weather.data?.forecast ?? []);
  return (
    <section className="space-y-2 rounded-xl border border-border bg-card p-4">
      <Link to="/buildings/$id" params={{ id: building.id }} className="font-semibold">
        {pick(lang, building.name_ar, building.name_en)}
      </Link>
      {weather.isPending ? (
        <p>{t("loading")}</p>
      ) : weather.isError ? (
        <p>{t("wx_error")}</p>
      ) : advisories.length ? (
        advisories.map((a) => (
          <p key={a.kind} className="text-sm">
            {a.date} · {t(a.kind === "rain" ? "wx_rule_rain" : "wx_rule_hum")}
          </p>
        ))
      ) : (
        <p className="text-sm text-muted-foreground">{t("no_alerts")}</p>
      )}
    </section>
  );
}
function Alerts() {
  const { t, lang } = useI18n(),
    { user } = useUser();
  const alerts = useQuery(alertsQuery()),
    buildings = useQuery(buildingsQuery()),
    qc = useQueryClient();
  const resolve = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase
        .from("alerts")
        .update({ resolved: true })
        .eq("id", id)
        .select("id")
        .maybeSingle();
      if (error || !data) throw new Error("resolve");
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["alerts"] }),
    onError: () => toast.error(t("resolve_failed")),
  });
  return (
    <Page title={t("alerts_title")}>
      <h2 className="text-2xl">{t("alerts_saved")}</h2>
      <QueryState
        pending={alerts.isPending}
        error={alerts.isError}
        retry={() => alerts.refetch()}
      />
      {alerts.data?.length === 0 && <p>{t("no_alerts")}</p>}
      {alerts.data?.map((a) => (
        <article key={a.id} className="space-y-3 rounded-xl border border-border bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link to="/buildings/$id" params={{ id: a.building_id }}>
              {pick(
                lang,
                buildings.data?.find((b) => b.id === a.building_id)?.name_ar,
                buildings.data?.find((b) => b.id === a.building_id)?.name_en,
              ) || t("view_profile")}
            </Link>
            <SeverityBadge value={a.severity} />
          </div>
          <p>{a.message}</p>
          {a.resolved ? (
            <p>{t("resolved")}</p>
          ) : (
            user && (
              <Button
                variant="outline"
                disabled={resolve.isPending}
                onClick={() => resolve.mutate(a.id)}
              >
                {t("resolve")}
              </Button>
            )
          )}
        </article>
      ))}
      <h2 className="text-2xl">{t("alerts_wx")}</h2>
      <QueryState
        pending={buildings.isPending}
        error={buildings.isError}
        retry={() => buildings.refetch()}
      />
      <div className="grid gap-4 md:grid-cols-2">
        {buildings.data?.map((b) => (
          <Forecast key={b.id} building={b} />
        ))}
      </div>
    </Page>
  );
}
