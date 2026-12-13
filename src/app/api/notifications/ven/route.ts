import { NextResponse, type NextRequest } from "next/server";
import { isMockMode, magmaGet } from "@/lib/magma/client";
import { fail } from "@/lib/magma/http";
import { MOCK_NOTE, MOCK_VEN } from "@/lib/magma/mock";
import { parseVenLatest } from "@/lib/magma/parsers";
import { ApiFailure } from "@/lib/magma/types";

export async function GET(request: NextRequest) {
  try {
    const simulate = request.nextUrl.searchParams.get("simulate") !== "false";
    const fetchedAt = new Date().toISOString();

    if (simulate || isMockMode()) {
      return NextResponse.json({
        data: MOCK_VEN,
        source: "MOCK",
        fetchedAt,
        label: "Simulasi (Data Riwayat Resmi)",
        note: simulate ? MOCK_NOTE : "Mode mock aktif; kredensial API belum tersedia.",
      });
    }

    try {
      const payload = await magmaGet<unknown>("/api/v2/volcano/ven/latest");
      const latest = parseVenLatest(payload);
      return NextResponse.json({
        data: latest ? [latest] : [],
        source: "MAGMA",
        fetchedAt,
        label: "Data resmi MAGMA",
      });
    } catch (error) {
      if (!(error instanceof ApiFailure)) throw error;
      return NextResponse.json({
        data: MOCK_VEN,
        source: "MOCK",
        fetchedAt,
        label: "Simulasi (Data Riwayat Resmi)",
        note: `API MAGMA gagal (${error.code}); data contoh ditampilkan. ${MOCK_NOTE}`,
      });
    }
  } catch (error) {
    return fail(error);
  }
}
