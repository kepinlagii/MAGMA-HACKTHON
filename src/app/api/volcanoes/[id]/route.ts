import { NextResponse } from "next/server";
import { LEVEL_LABELS, levelFromStatus } from "@/lib/mascot-rules";
import { isMockMode, magmaGet } from "@/lib/magma/client";
import { fail } from "@/lib/magma/http";
import { MOCK_NOTE, mockDetail } from "@/lib/magma/mock";
import { parseStatusDates, parseVar, parseVenLatest, plainSummary, parseVolcanoList } from "@/lib/magma/parsers";
import { ApiFailure, type VolcanoDetail } from "@/lib/magma/types";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const fetchedAt = new Date().toISOString();

    if (isMockMode()) {
      const detail = mockDetail(id);
      if (!detail) return Response.json({ code: "NOT_FOUND", message: "Gunung tidak ditemukan." }, { status: 404 });
      return NextResponse.json({ data: detail, source: "MOCK", fetchedAt, note: MOCK_NOTE });
    }

    try {
      const [listPayload, statusPayload, varPayload, venPayload] = await Promise.all([
        magmaGet<unknown>("/api/v2/volcano/list"),
        magmaGet<unknown>("/api/v2/volcano/list/status-date"),
        magmaGet<unknown>(`/api/v2/volcano/var/${encodeURIComponent(id)}`),
        magmaGet<unknown>("/api/v2/volcano/ven/latest"),
      ]);

      const found = parseVolcanoList(listPayload).find(
        (v) => v.code.toLowerCase() === id.toLowerCase() || v.name.toLowerCase() === id.toLowerCase(),
      );
      if (!found) {
        return Response.json({ code: "NOT_FOUND", message: "Gunung tidak ditemukan." }, { status: 404 });
      }

      const statusInfo = parseStatusDates(statusPayload).get(found.name.toLowerCase());
      const level = statusInfo?.level ?? levelFromStatus(found.status) ?? 1;
      const varInfo = parseVar(varPayload);
      const ven = parseVenLatest(venPayload);

      const detail: VolcanoDetail = {
        id: found.code.toLowerCase(),
        code: found.code,
        name: found.name,
        region: found.region,
        level,
        status: LEVEL_LABELS[level],
        lat: found.lat,
        lng: found.lng,
        updatedAt: statusInfo?.date ?? varInfo?.tanggal,
        ...(varInfo
          ? {
              var: {
                ...(varInfo.noticenumber ? { noticenumber: varInfo.noticenumber } : {}),
                ...(varInfo.tanggal ? { tanggal: varInfo.tanggal } : {}),
                raw: varInfo.raw,
                plain: plainSummary(varInfo.raw, level),
              },
            }
          : {}),
        ...(ven && ven.code === found.code ? { recommendation: ven.recommendation } : {}),
      };

      return NextResponse.json({ data: detail, source: "MAGMA", fetchedAt });
    } catch (error) {
      if (!(error instanceof ApiFailure)) throw error;
      const detail = mockDetail(id);
      if (!detail) return Response.json({ code: "NOT_FOUND", message: "Gunung tidak ditemukan." }, { status: 404 });
      return NextResponse.json({
        data: detail,
        source: "MOCK",
        fetchedAt,
        note: `API MAGMA gagal (${error.code}); data contoh ditampilkan. ${MOCK_NOTE}`,
      });
    }
  } catch (error) {
    return fail(error);
  }
}
