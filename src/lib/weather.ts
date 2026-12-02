import type { DailyForecast } from "./weather-rules";

export type WeatherData = {
  current: { humidity: number | null; temperature: number | null; precipitation: number | null; time: string };
  forecast: (DailyForecast & { tMax: number | null; tMin: number | null })[];
  past: { date: string; humidity: number | null; rain: number | null; tMax: number | null }[];
  fetchedAt: string;
};

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);

export async function fetchWeather(lat: number, lng: number, signal?: AbortSignal): Promise<WeatherData> {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(lat));
  url.searchParams.set("longitude", String(lng));
  url.searchParams.set("current", "relative_humidity_2m,temperature_2m,precipitation");
  url.searchParams.set("daily", "precipitation_probability_max,precipitation_sum,relative_humidity_2m_max,temperature_2m_max,temperature_2m_min,relative_humidity_2m_mean");
  url.searchParams.set("past_days", "30");
  url.searchParams.set("forecast_days", "7");
  url.searchParams.set("timezone", "Asia/Riyadh");
  const timeout = AbortSignal.timeout(15000);
  const res = await fetch(url, { signal: signal ? AbortSignal.any([signal, timeout]) : timeout });
  if (!res.ok) throw new Error(`Open-Meteo ${res.status}`);
  const j = (await res.json()) as {
    current?: Record<string, unknown>;
    daily?: Record<string, unknown[]>;
  };
  const d = j.daily ?? {};
  const dates = d["time"];
  if (!Array.isArray(dates) || !dates.length || !dates.every((date): date is string => typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date))) {
    throw new Error("Incomplete Open-Meteo response");
  }
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Riyadh" });
  const rows = dates.map((date, i) => ({
    date,
    rainProbMax: num(d["precipitation_probability_max"]?.[i]),
    rainSum: num(d["precipitation_sum"]?.[i]),
    humidityMax: num(d["relative_humidity_2m_max"]?.[i]),
    humidityMean: num(d["relative_humidity_2m_mean"]?.[i]),
    tMax: num(d["temperature_2m_max"]?.[i]),
    tMin: num(d["temperature_2m_min"]?.[i]),
  }));
  const c = j.current ?? {};
  return {
    current: {
      humidity: num(c["relative_humidity_2m"]),
      temperature: num(c["temperature_2m"]),
      precipitation: num(c["precipitation"]),
      time: typeof c["time"] === "string" ? c["time"] : "",
    },
    forecast: rows.filter((r) => r.date >= today).map(({ humidityMean: _h, ...r }) => r),
    past: rows.filter((r) => r.date < today).map((r) => ({ date: r.date, humidity: r.humidityMean, rain: r.rainSum, tMax: r.tMax })),
    fetchedAt: new Date().toISOString(),
  };
}

export const weatherQuery = (lat: number, lng: number) => ({
  queryKey: ["weather", lat, lng] as const,
  queryFn: ({ signal }: { signal: AbortSignal }) => fetchWeather(lat, lng, signal),
  staleTime: 10 * 60 * 1000,
  retry: 1,
});
