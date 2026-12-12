import { describe, expect, it } from "vitest";
import { haversineKm, parseCoordinates } from "@/lib/geo";
import { levelFromStatus } from "@/lib/mascot-rules";

describe("geo", () => {
  it("menghitung jarak haversine yang wajar", () => {
    const distance = haversineKm({ lat: -7.7956, lng: 110.3695 }, { lat: -7.54, lng: 110.446 });
    expect(distance).toBeGreaterThan(0);
    expect(distance).toBeLessThan(100);
  });

  it("menolak koordinat tidak valid", () => {
    expect(parseCoordinates(new URLSearchParams("lat=abc&lng=110"))).toBeNull();
    expect(parseCoordinates(new URLSearchParams("lat=100&lng=110"))).toBeNull();
  });

  it("memetakan level dari teks status resmi", () => {
    expect(levelFromStatus("Level III (Siaga)")).toBe(3);
    expect(levelFromStatus(2)).toBe(2);
    expect(levelFromStatus("unknown")).toBeNull();
  });
});
