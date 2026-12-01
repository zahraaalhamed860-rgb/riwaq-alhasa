import { describe, expect, it } from "vitest";
import { forecastAdvisories } from "@/lib/weather-rules";

const day = (o: Partial<{ rainProbMax: number; rainSum: number; humidityMax: number }>) => ({
  date: "2026-12-01", rainProbMax: o.rainProbMax ?? 0, rainSum: o.rainSum ?? 0, humidityMax: o.humidityMax ?? 0,
});

describe("forecastAdvisories", () => {
  it("flags rain at 60% probability", () => expect(forecastAdvisories([day({ rainProbMax: 60 })]).map((a) => a.kind)).toEqual(["rain"]));
  it("flags rain at 2 mm", () => expect(forecastAdvisories([day({ rainSum: 2 })]).map((a) => a.kind)).toEqual(["rain"]));
  it("flags humidity at 85%", () => expect(forecastAdvisories([day({ humidityMax: 85 })]).map((a) => a.kind)).toEqual(["humidity"]));
  it("stays quiet in calm weather", () => expect(forecastAdvisories([day({ rainProbMax: 30, humidityMax: 60 })])).toEqual([]));
});
