import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchWeather } from "@/lib/weather";

afterEach(() => vi.unstubAllGlobals());

describe("Weather response validation", () => {
  it("rejects an empty success response instead of showing empty forecasts", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) }));
    await expect(fetchWeather(25.4, 49.6)).rejects.toThrow("Incomplete");
  });
  it("preserves missing readings as null and passes a cancellation signal", async () => {
    const request = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        current: { temperature_2m: 24, relative_humidity_2m: null },
        daily: { time: ["2099-01-01"], precipitation_sum: [null] },
      }),
    });
    vi.stubGlobal("fetch", request);
    const result = await fetchWeather(25.4, 49.6);
    expect(result.current.humidity).toBeNull();
    expect(result.current.temperature).toBe(24);
    expect(result.forecast[0]?.rainSum).toBeNull();
    expect(request.mock.calls[0]?.[1].signal).toBeDefined();
  });
});
