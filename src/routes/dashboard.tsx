import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useState } from "react";
import { useI18n, pick } from "@/lib/i18n";
import { buildingsQuery, assessmentsQuery, comparisonsQuery, alertsQuery } from "@/lib/data";
import { Page, QueryState, BuildingSelect, AssessmentView } from "@/components/riwaq/RecordViews";
import { WeatherPanel } from "@/components/riwaq/WeatherPanel";
import { meta } from "@/lib/seo";
export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: meta("Dashboard", "Heritage monitoring and saved assessment overview.") }),
  component: Dashboard,
});
function Dashboard() {
  const { t, lang } = useI18n();
  const buildings = useQuery(buildingsQuery()),
    assessments = useQuery(assessmentsQuery()),
    comparisons = useQuery(comparisonsQuery()),
    alerts = useQuery(alertsQuery());
  const [selected, setSelected] = useState("");
  const queries = [buildings, assessments, comparisons, alerts];
  const pending = queries.some((query) => query.isPending),
    error = queries.some((query) => query.isError);
  if (pending || error)
    return (
      <Page title={t("nav_dashboard")}>
        <QueryState
          pending={pending}
          error={error}
          retry={() => queries.forEach((query) => query.refetch())}
        />
      </Page>
    );
  const list = buildings.data ?? [];
  const distribution = (["unknown", "low", "moderate", "high"] as const).map((status) => ({
    name: t(`st_${status}`),
    count: list.filter((b) => b.status === status).length,
  }));
  const worsening = new Set(
    (comparisons.data ?? [])
      .filter((record) => record.trend === "increased")
      .map((record) => record.building_id),
  );
  const building = list.find((b) => b.id === (selected || list[0]?.id));
  return (
    <Page title={t("nav_dashboard")}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          [t("d_buildings"), list.length],
          [t("d_inspections"), assessments.data?.length ?? 0],
          [
            t("d_attention"),
            list.filter((b) => b.status === "high" || b.status === "moderate").length,
          ],
          [t("d_open_alerts"), alerts.data?.filter((a) => !a.resolved).length ?? 0],
        ].map(([label, value]) => (
          <section key={String(label)} className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="font-display text-4xl">{value}</p>
          </section>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{t("recent_limit")}</p>
      <section className="rounded-2xl border border-border bg-card p-6">
        <h2 className="mb-4 text-xl">{t("d_distribution")}</h2>
        <div className="h-64" dir="ltr">
          <ResponsiveContainer>
            <BarChart data={distribution}>
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar
                dataKey="count"
                name={t("d_buildings")}
                fill="var(--chart-1)"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
      <h2 className="text-2xl">{t("d_worsening")}</h2>
      {worsening.size ? (
        list
          .filter((b) => worsening.has(b.id))
          .map((b) => (
            <Link
              className="block text-primary"
              key={b.id}
              to="/buildings/$id"
              params={{ id: b.id }}
            >
              {pick(lang, b.name_ar, b.name_en)}
            </Link>
          ))
      ) : (
        <p>{t("empty")}</p>
      )}
      <BuildingSelect buildings={list} value={building?.id ?? ""} onChange={setSelected} />
      {building && <WeatherPanel lat={building.lat} lng={building.lng} />}
      <h2 className="text-2xl">{t("d_recent")}</h2>
      {assessments.data?.length ? (
        assessments.data.slice(0, 10).map((a) => (
          <section key={a.id}>
            <Link
              className="mb-2 block text-primary"
              to="/buildings/$id"
              params={{ id: a.building_id }}
            >
              {pick(
                lang,
                list.find((b) => b.id === a.building_id)?.name_ar,
                list.find((b) => b.id === a.building_id)?.name_en,
              ) || t("view_profile")}
            </Link>
            <AssessmentView assessment={a} />
          </section>
        ))
      ) : (
        <p>{t("empty")}</p>
      )}
    </Page>
  );
}
