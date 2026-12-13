import { NextResponse, type NextRequest } from "next/server";
import { haversineKm, parseCoordinates } from "@/lib/geo";
import { LEVEL_LABELS, levelFromStatus } from "@/lib/mascot-rules";
import { isMockMode, magmaGet } from "@/lib/magma/client";
import { badRequest, fail } from "@/lib/magma/http";
import { MOCK_NOTE, mockSummaries } from "@/lib/magma/mock";
import { parseStatusDates, parseVolcanoList } from "@/lib/magma/parsers";
import { ApiFailure, type VolcanoSummary } from "@/lib/magma/types";

export async function GET(request: NextRequest) {
  try {
    const user = parseCoordinates(request.nextUrl.searchParams);
    if (!user) {
      return badRequest("lat,lng", "Parameter lat dan lng wajib berupa angka yang valid.");
    }

    const rawLimit = Number(request.nextUrl.searchParams.get("limit") ?? "10");
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(Math.trunc(rawLimit), 1), 50) : 10;
    const fetchedAt = new Date().toISOString();
    const mockItems = () => mockSummaries().map((v) => ({ ...v, distanceKm: haversineKm(user, v) }));

    let items: VolcanoSummary[];
    let source: "MAGMA" | "MOCK";
    let note: string | undefined;

    if (isMockMode()) {
      items = mockItems();
      source = "MOCK";
      note = MOCK_NOTE;
    } else {
      try {
        const [listPayload, statusPayload] = await Promise.all([
          magmaGet<unknown>("/api/v2/volcano/list"),
          magmaGet<unknown>("/api/v2/volcano/list/status-date"),
        ]);
        const statusByLowerName = parseStatusDates(statusPayload);
        items = parseVolcanoList(listPayload).map((v) => {
          const statusInfo = statusByLowerName.get(v.name.toLowerCase());
          const level = statusInfo?.level ?? levelFromStatus(v.status) ?? 1;
          return {
            id: v.code.toLowerCase(),
            code: v.code,
            name: v.name,
            region: v.region,
            level,
            status: LEVEL_LABELS[level],
            lat: v.lat,
            lng: v.lng,
            distanceKm: haversineKm(user, v),
            updatedAt: statusInfo?.date,
          };
        });
        source = "MAGMA";
      } catch (error) {
        if (!(error instanceof ApiFailure)) throw error;
        items = mockItems();
        source = "MOCK";
        note = `API MAGMA gagal (${error.code}); data contoh ditampilkan. ${MOCK_NOTE}`;
      }
    }

    items.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
    return NextResponse.json({
      data: items.slice(0, limit),
      source,
      fetchedAt,
      ...(note ? { note } : {}),
    });
  } catch (error) {
    return fail(error);
  }
}
