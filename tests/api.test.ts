import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { GET as nearbyGet } from "@/app/api/volcanoes/nearby/route";
import { GET as detailGet } from "@/app/api/volcanoes/[id]/route";
import { GET as glossaryGet } from "@/app/api/glossary/route";
import { GET as venGet } from "@/app/api/notifications/ven/route";

describe("BFF mock mode", () => {
  beforeAll(() => {
    vi.stubEnv("MAGMA_USE_MOCK", "true");
  });
  afterAll(() => {
    vi.unstubAllEnvs();
  });

  it("nearby mengembalikan daftar terurut berdasarkan jarak", async () => {
    const response = await nearbyGet(
      new NextRequest("http://localhost/api/volcanoes/nearby?lat=-7.8&lng=110.4&limit=3"),
    );
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.source).toBe("MOCK");
    expect(body.data).toHaveLength(3);
    const distances = body.data.map((item: { distanceKm: number }) => item.distanceKm);
    expect(distances).toEqual([...distances].sort((a, b) => a - b));
  });

  it("nearby menolak koordinat invalid dengan format error konsisten", async () => {
    const response = await nearbyGet(new NextRequest("http://localhost/api/volcanoes/nearby?lat=x&lng=110"));
    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body).toMatchObject({ code: "BAD_REQUEST" });
    expect(body.field).toBeTruthy();
  });

  it("detail gunung mengembalikan teks asli VAR", async () => {
    const response = await detailGet(new Request("http://localhost/api/volcanoes/merapi"), {
      params: Promise.resolve({ id: "merapi" }),
    });
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.data.var.raw.length).toBeGreaterThan(0);
    expect(body.data.var.plain).toContain("Status resmi");
  });

  it("glossarium dan VEN simulasi punya label", async () => {
    const glossary = await glossaryGet();
    expect((await glossary.json()).data.length).toBeGreaterThan(0);

    const ven = await venGet(new NextRequest("http://localhost/api/notifications/ven?simulate=true"));
    const body = await ven.json();
    expect(body.label).toBe("Simulasi (Data Riwayat Resmi)");
    expect(body.data[0].recommendation).toContain("Besuk Kobokan");
  });
});
