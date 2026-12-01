import { useQuery } from "@tanstack/react-query";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Droplets, Thermometer, CloudRain, Umbrella } from "lucide-react";
import { weatherQuery } from "@/lib/weather";
import { useI18n } from "@/lib/i18n";

export function WeatherPanel({ lat, lng }: { lat: number; lng: number }) {
  const { t, lang } = useI18n();
  const q = useQuery(weatherQuery(lat, lng));
  if (q.isPending) return <div className="h-64 animate-pulse rounded-2xl bg-muted" />;
  if (q.isError) return <p className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">{t("wx_error")}</p>;
  const w = q.data;
  const fmtDay = (d: string) => new Date(d).toLocaleDateString(lang === "ar" ? "ar-SA" : "en-GB", { day: "numeric", month: "short" });
  const stats = [
    { icon: Droplets, label: t("humidity"), v: w.current.humidity, u: "%" },
    { icon: Thermometer, label: t("temperature"), v: w.current.temperature, u: "°C" },
    { icon: CloudRain, label: t("rain"), v: w.current.precipitation, u: " mm" },
    { icon: Umbrella, label: t("rain_prob"), v: w.forecast[0]?.rainProbMax ?? null, u: "%" },
  ];
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-4">
            <s.icon className="size-4 text-accent" />
            <p className="mt-2 text-xs text-muted-foreground">{s.label}</p>
            <p className="font-display text-2xl">{s.v == null ? "—" : `${s.v}${s.u}`}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="mb-3 text-sm font-medium">{t("forecast7")}</p>
          <div className="h-52" dir="ltr">
            <ResponsiveContainer>
              <BarChart data={w.forecast.map((f) => ({ d: fmtDay(f.date), p: f.rainProbMax, h: f.humidityMax }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="d" fontSize={11} />
                <YAxis fontSize={11} domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="h" name={t("humidity")} fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="p" name={t("rain_prob")} fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="mb-3 text-sm font-medium">{t("past30")} · {t("humidity")}</p>
          <div className="h-52" dir="ltr">
            <ResponsiveContainer>
              <AreaChart data={w.past.map((p) => ({ d: fmtDay(p.date), h: p.humidity }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="d" fontSize={11} interval={6} />
                <YAxis fontSize={11} domain={[0, 100]} />
                <Tooltip />
                <Area dataKey="h" name={t("humidity")} stroke="var(--chart-2)" fill="var(--chart-2)" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        {t("wx_source")} {new Date(w.fetchedAt).toLocaleString(lang === "ar" ? "ar-SA" : "en-GB")} · {t("wx_note")}
      </p>
    </div>
  );
}
