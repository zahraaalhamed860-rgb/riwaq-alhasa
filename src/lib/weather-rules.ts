export type DailyForecast = { date: string; rainProbMax: number | null; rainSum: number | null; humidityMax: number | null };
export type Advisory = { kind: "rain" | "humidity"; date: string };

/** Forecast-based inspection advisories: rain chance ≥ 60% or rain ≥ 2 mm; humidity ≥ 85%. */
export function forecastAdvisories(days: DailyForecast[]): Advisory[] {
  const out: Advisory[] = [];
  const rainDay = days.find((d) => (d.rainProbMax ?? 0) >= 60 || (d.rainSum ?? 0) >= 2);
  if (rainDay) out.push({ kind: "rain", date: rainDay.date });
  const humDay = days.find((d) => (d.humidityMax ?? 0) >= 85);
  if (humDay) out.push({ kind: "humidity", date: humDay.date });
  return out;
}
