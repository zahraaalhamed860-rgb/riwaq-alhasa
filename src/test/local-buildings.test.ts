import { afterEach, describe, expect, it, vi } from "vitest";
import { addLocalBuilding, readLocalBuildings } from "@/lib/local-buildings";

afterEach(() => vi.restoreAllMocks());
describe("guest building storage", () => {
  const input = { name_ar: "مبنى تجريبي", name_en: "Test building", area: "", history_ar: null, history_en: null, materials_ar: null, materials_en: null, lat: 25.42, lng: 49.62 };
  function storage() {
    const data = new Map<string, string>();
    const value = { getItem: vi.fn((key: string) => data.get(key) ?? null), setItem: vi.fn((key: string, value: string) => { data.set(key, value); }) };
    vi.spyOn(window, "localStorage", "get").mockReturnValue(value as unknown as Storage);
    return value;
  }
  it("keeps guest buildings across reads without inventing a condition", () => {
    storage();
    const b = addLocalBuilding(input);
    expect(readLocalBuildings()).toEqual([b]);
    expect(b.status).toBe("unknown");
    expect(b.created_by).toBeNull();
  });
  it("does not report a save when browser storage fails", () => {
    const s = storage();
    s.setItem.mockImplementation(() => { throw new Error("Quota"); });
    expect(() => addLocalBuilding(input)).toThrow("Quota");
  });
  it("rejects invalid coordinates", () => {
    storage();
    expect(() => addLocalBuilding({ ...input, lat: 100 })).toThrow();
  });
});
